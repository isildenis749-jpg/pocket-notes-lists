export type ListItem = { id: string; text: string; done: boolean };

export type Note = {
  id: string;
  type: "note" | "list";
  title: string;
  body: string;
  items: ListItem[];
  favourite: boolean;
  /** One of the examples the app starts with. */
  example?: boolean;
  createdAt: number;
  updatedAt: number;
};

export function makeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function createNote(type: Note["type"], id: string = makeId(), now: number = Date.now()): Note {
  return { id, type, title: "", body: "", items: [], favourite: false, createdAt: now, updatedAt: now };
}

/** An independent copy: its own id and item ids, not a favourite, not an example. */
export function cloneNote(
  note: Note,
  id: string = makeId(),
  now: number = Date.now(),
  itemId: () => string = makeId,
): Note {
  return {
    ...note,
    id,
    items: note.items.map((item) => ({ ...item, id: itemId() })),
    favourite: false,
    example: false,
    createdAt: now,
    updatedAt: now,
  };
}

/** Favourites first, then the most recently changed. */
export function sortNotes(notes: readonly Note[]): Note[] {
  return [...notes].sort((a, b) => Number(b.favourite) - Number(a.favourite) || b.updatedAt - a.updatedAt);
}

/** Nothing was written in it. */
export function isEmptyNote(note: Note): boolean {
  return !note.title.trim() && !note.body.trim() && note.items.every((item) => !item.text.trim());
}
