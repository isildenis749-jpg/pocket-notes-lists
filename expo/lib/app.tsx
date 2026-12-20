import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";

import { isLang, type Lang, matchLang, type QuestionId, QUESTION_IDS, type StringKey, STRINGS } from "./i18n";
import { cloneNote, createNote, makeId, type Note, sortNotes } from "./notes";
import { checkAnswer, checkPin, makeAnswerSecret, makeSecret, type Secret } from "./pin";
import { secureGet, secureSet } from "./secure";

const NOTES_KEY = "tuck.notes.v1";
const LANG_KEY = "tuck.language";
const CREDENTIALS_KEY = "tuck.credentials";

type Credentials = { pin: Secret; answer: Secret; questionId: QuestionId };

type AppValue = {
  /** Saved data has been read. */
  ready: boolean;
  /** The setup wizard has been completed. */
  isSetUp: boolean;
  unlocked: boolean;
  lang: Lang;
  t: (key: StringKey) => string;
  setLang: (lang: Lang) => void;
  questionId: QuestionId | null;
  completeSetup: (pin: string, questionId: QuestionId, answer: string) => void;
  unlock: (pin: string) => boolean;
  lock: () => void;
  verifyAnswer: (answer: string) => boolean;
  resetPin: (pin: string) => void;
  /** Favourites first, then the most recently changed. */
  notes: Note[];
  getNote: (id: string) => Note | undefined;
  addNote: (type: Note["type"]) => Note;
  updateNote: (id: string, patch: Partial<Pick<Note, "title" | "body" | "items">>) => void;
  toggleFavourite: (id: string) => void;
  duplicateNote: (id: string) => void;
  deleteNote: (id: string) => Note | undefined;
  restoreNote: (note: Note) => void;
  removeExamples: () => void;
};

const AppContext = createContext<AppValue | null>(null);

function deviceLang(): Lang {
  try {
    return matchLang(Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    return "en-GB";
  }
}

function exampleNotes(lang: Lang): Note[] {
  const s = STRINGS[lang];
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    {
      ...createNote("list", makeId(), now - 2 * 60 * 60 * 1000),
      title: s.ex2Title,
      items: s.ex2Items.split("|").map((text, i) => ({ id: makeId() + i, text, done: i < 2 })),
      example: true,
    },
    { ...createNote("note", makeId(), now - 3 * day), title: s.ex1Title, body: s.ex1Body, favourite: true, example: true },
  ];
}

function parseNotes(raw: string | null): Note[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data?.notes) ? data.notes : [];
  } catch {
    return [];
  }
}

function parseCredentials(raw: string | null): Credentials | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data?.pin?.hash && data?.answer?.hash && QUESTION_IDS.includes(data.questionId)) return data;
  } catch {
    // Unreadable: treated as not set up.
  }
  return null;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [lang, setLangState] = useState<Lang>(deviceLang);
  const [notes, setNotes] = useState<Note[]>([]);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      AsyncStorage.getItem(NOTES_KEY).catch(() => null),
      AsyncStorage.getItem(LANG_KEY).catch(() => null),
      secureGet(CREDENTIALS_KEY).catch(() => null),
    ]).then(([savedNotes, savedLang, savedCredentials]) => {
      if (cancelled) return;
      setNotes(parseNotes(savedNotes));
      if (isLang(savedLang)) setLangState(savedLang);
      setCredentials(parseCredentials(savedCredentials));
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const saveNotes = useCallback(() => {
    AsyncStorage.setItem(NOTES_KEY, JSON.stringify({ version: 1, notes: notesRef.current })).catch(() => {});
  }, []);

  // Typing saves shortly after the last change.
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(saveNotes, 250);
    return () => clearTimeout(timer);
  }, [notes, ready, saveNotes]);

  // Leaving the app saves at once and locks it.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "background") return;
      if (ready) saveNotes();
      setUnlocked(false);
    });
    return () => sub.remove();
  }, [ready, saveNotes]);

  const saveCredentials = useCallback((next: Credentials) => {
    setCredentials(next);
    secureSet(CREDENTIALS_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const value = useMemo<AppValue>(() => {
    const change = (id: string, edit: (note: Note) => Note) =>
      setNotes((all) => all.map((note) => (note.id === id ? edit(note) : note)));
    return {
      ready,
      isSetUp: credentials !== null,
      unlocked,
      lang,
      t: (key) => STRINGS[lang][key],
      setLang: (next) => {
        setLangState(next);
        AsyncStorage.setItem(LANG_KEY, next).catch(() => {});
      },
      questionId: credentials?.questionId ?? null,
      completeSetup: (pin, questionId, answer) => {
        saveCredentials({ pin: makeSecret(pin), answer: makeAnswerSecret(answer), questionId });
        setNotes((all) => (all.length ? all : exampleNotes(lang)));
        setUnlocked(true);
      },
      unlock: (pin) => {
        const ok = credentials !== null && checkPin(pin, credentials.pin);
        if (ok) setUnlocked(true);
        return ok;
      },
      lock: () => setUnlocked(false),
      verifyAnswer: (answer) => credentials !== null && checkAnswer(answer, credentials.answer),
      resetPin: (pin) => {
        if (!credentials) return;
        saveCredentials({ ...credentials, pin: makeSecret(pin) });
        setUnlocked(true);
      },
      notes: sortNotes(notes),
      getNote: (id) => notes.find((note) => note.id === id),
      addNote: (type) => {
        const note = createNote(type);
        setNotes((all) => [...all, note]);
        return note;
      },
      updateNote: (id, patch) => change(id, (note) => ({ ...note, ...patch, updatedAt: Date.now() })),
      toggleFavourite: (id) => change(id, (note) => ({ ...note, favourite: !note.favourite })),
      duplicateNote: (id) =>
        setNotes((all) => {
          const source = all.find((note) => note.id === id);
          return source ? [...all, cloneNote(source)] : all;
        }),
      deleteNote: (id) => {
        const note = notes.find((n) => n.id === id);
        setNotes((all) => all.filter((n) => n.id !== id));
        return note;
      },
      restoreNote: (note) => setNotes((all) => (all.some((n) => n.id === note.id) ? all : [...all, note])),
      removeExamples: () => setNotes((all) => all.filter((note) => !note.example)),
    };
  }, [ready, credentials, unlocked, lang, notes, saveCredentials]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppValue {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
