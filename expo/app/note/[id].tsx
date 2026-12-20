import { Redirect, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  type TextInputInstance,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import { useToast } from "@/components/ui/Toast";
import { useApp } from "@/lib/app";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { isEmptyNote, makeId, type ListItem, type Note } from "@/lib/notes";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const { unlocked, t, updateNote, toggleFavourite, duplicateNote, deleteNote, restoreNote } = app;
  const note = app.getNote(id);
  const router = useRouter();
  const toast = useToast();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState("");
  const addRef = useRef<TextInputInstance>(null);

  // A note nobody wrote in is not kept.
  const latest = useRef({ note, deleteNote });
  latest.current = { note, deleteNote };
  useEffect(
    () => () => {
      const { note: last, deleteNote: drop } = latest.current;
      if (last && isEmptyNote(last)) drop(last.id);
    },
    [],
  );

  if (!unlocked) return <Redirect href="/lock" />;
  if (!note) return <View className="flex-1 bg-background" />;

  const setItems = (items: ListItem[]) => updateNote(note.id, { items });
  const addItem = () => {
    const text = draft.trim();
    if (!text) return;
    setItems([...note.items, { id: makeId(), text, done: false }]);
    setDraft("");
  };
  const remove = (current: Note) => {
    router.back();
    const removed = deleteNote(current.id);
    if (removed && !isEmptyNote(removed)) {
      toast.show({ message: t("deleted"), action: { label: t("undo"), onPress: () => restoreNote(removed) } });
    }
  };

  const titleField = (
    <TextInput
      value={note.title}
      onChangeText={(title) => updateNote(note.id, { title })}
      placeholder={t("title")}
      placeholderTextColor={c.noteMuted}
      accessibilityLabel={t("title")}
      multiline
      scrollEnabled={false}
      submitBehavior="blurAndSubmit"
      className="min-h-[44px] py-stack text-[28px] font-bold leading-[34px] text-note-foreground"
    />
  );
  const padding = {
    paddingHorizontal: space.margin,
    paddingTop: space.stack,
    paddingBottom: insets.bottom + space.pause,
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="bg-note"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: t("notes"),
          headerShadowVisible: false,
          headerTintColor: c.noteForeground,
          headerStyle: { backgroundColor: c.note },
          contentStyle: { backgroundColor: c.note },
        }}
      />
      <HeaderActions
        tint={c.noteForeground}
        actions={[
          {
            icon: note.favourite ? "star.fill" : "star",
            label: note.favourite ? t("unfav") : t("fav"),
            onPress: () => {
              tick();
              toggleFavourite(note.id);
            },
          },
          {
            icon: "ellipsis.circle",
            label: t("options"),
            menu: [
              {
                label: t("clone"),
                icon: "doc.on.doc",
                onPress: () => {
                  duplicateNote(note.id);
                  router.back();
                },
              },
              { label: t("del"), icon: "trash", destructive: true, onPress: () => remove(note) },
            ],
          },
        ]}
      />
      {note.type === "note" ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[readable, padding, { flexGrow: 1 }]}
        >
          {titleField}
          <TextInput
            value={note.body}
            onChangeText={(body) => updateNote(note.id, { body })}
            placeholder={t("writeNote")}
            placeholderTextColor={c.noteMuted}
            accessibilityLabel={t("writeNote")}
            multiline
            scrollEnabled={false}
            textAlignVertical="top"
            className="min-h-[240px] flex-1 py-stack text-[17px] leading-[24px] text-note-foreground"
          />
        </ScrollView>
      ) : (
        <FlatList
          data={note.items}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[readable, padding]}
          ListHeaderComponent={titleField}
          renderItem={({ item }) => (
            <View className="min-h-[48px] flex-row items-center">
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
                accessibilityLabel={item.text || t("listItem")}
                onPress={() => {
                  tick();
                  setItems(note.items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)));
                }}
                className="min-h-[44px] min-w-[44px] items-start justify-center active:opacity-60"
              >
                <SymbolView
                  key={item.done ? "on" : "off"}
                  {...symbolProps(item.done ? "checkmark.circle.fill" : "circle")}
                  size={24}
                  tintColor={item.done ? c.noteMuted : c.noteForeground}
                />
              </Pressable>
              <TextInput
                value={item.text}
                onChangeText={(text) => setItems(note.items.map((i) => (i.id === item.id ? { ...i, text } : i)))}
                placeholder={t("listItem")}
                placeholderTextColor={c.noteMuted}
                accessibilityLabel={t("listItem")}
                className={
                  item.done
                    ? "min-h-[44px] flex-1 py-stack text-[17px] text-note-muted line-through"
                    : "min-h-[44px] flex-1 py-stack text-[17px] text-note-foreground"
                }
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${t("removeItem")}: ${item.text}`}
                onPress={() => setItems(note.items.filter((i) => i.id !== item.id))}
                className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
              >
                <SymbolView {...symbolProps("xmark")} size={20} tintColor={c.noteMuted} />
              </Pressable>
            </View>
          )}
          ListFooterComponent={
            <View className="min-h-[48px] flex-row items-center">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("addItem")}
                onPress={() => (draft.trim() ? addItem() : addRef.current?.focus())}
                className="min-h-[44px] min-w-[44px] items-start justify-center active:opacity-60"
              >
                <SymbolView {...symbolProps("plus")} size={24} tintColor={c.noteForeground} />
              </Pressable>
              <TextInput
                ref={addRef}
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={addItem}
                onBlur={addItem}
                submitBehavior="submit"
                returnKeyType="next"
                placeholder={t("addItem")}
                placeholderTextColor={c.noteMuted}
                accessibilityLabel={t("addItem")}
                className="min-h-[44px] flex-1 py-stack text-[17px] text-note-foreground"
              />
            </View>
          }
        />
      )}
    </KeyboardAvoidingView>
  );
}
