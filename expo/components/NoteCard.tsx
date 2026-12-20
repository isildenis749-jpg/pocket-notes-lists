import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { AnchoredMenu } from "@/components/native/AnchoredMenu";
import { Text } from "@/components/ui/Text";
import { useApp } from "@/lib/app";
import { tick } from "@/lib/haptics";
import type { Note } from "@/lib/notes";
import { symbolProps } from "@/lib/symbols";
import { depth, useAppColorScheme, useThemeColors } from "@/lib/theme";

const PREVIEW_ITEMS = 5;

/** One note or list as a canary sheet: its content opens it, the star and the menu act on it. */
export function NoteCard({
  note,
  width,
  onOpen,
  onDelete,
}: {
  note: Note;
  width: number;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const { t, toggleFavourite, duplicateNote } = useApp();
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const [menu, setMenu] = useState(false);
  const title = note.title.trim() || t("untitled");
  const items = note.items.filter((item) => item.text.trim());
  const favLabel = note.favourite ? t("unfav") : t("fav");

  return (
    <View style={[{ width }, depth[scheme]]} className="rounded-card bg-note">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={onOpen}
        className="min-h-[88px] gap-stack px-inset pt-inset active:opacity-60"
      >
        <Text className="text-[17px] font-semibold leading-[22px] text-note-foreground" numberOfLines={3}>
          {title}
        </Text>
        {note.type === "note" && note.body.trim() ? (
          <Text className="text-[15px] leading-[20px] text-note-foreground" numberOfLines={6}>
            {note.body.trim()}
          </Text>
        ) : null}
        {note.type === "list"
          ? items.slice(0, PREVIEW_ITEMS).map((item) => (
              <View key={item.id} className="flex-row items-center gap-stack">
                <SymbolView
                  {...symbolProps(item.done ? "checkmark.circle.fill" : "circle")}
                  size={16}
                  tintColor={item.done ? c.noteMuted : c.noteForeground}
                />
                <Text
                  numberOfLines={1}
                  className={
                    item.done
                      ? "flex-1 text-[15px] leading-[20px] text-note-muted line-through"
                      : "flex-1 text-[15px] leading-[20px] text-note-foreground"
                  }
                >
                  {item.text}
                </Text>
              </View>
            ))
          : null}
        {note.type === "list" && items.length > PREVIEW_ITEMS ? (
          <Text className="text-[13px] text-note-muted">+{items.length - PREVIEW_ITEMS}</Text>
        ) : null}
      </Pressable>
      <View className="flex-row items-center justify-between px-[4px]">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favLabel}
          onPress={() => {
            tick();
            toggleFavourite(note.id);
          }}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <SymbolView
            key={note.favourite ? "on" : "off"}
            {...symbolProps(note.favourite ? "star.fill" : "star")}
            size={22}
            tintColor={note.favourite ? c.noteForeground : c.noteMuted}
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("options")}: ${title}`}
          accessibilityState={{ expanded: menu }}
          onPress={() => setMenu(true)}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <SymbolView {...symbolProps("ellipsis")} size={22} tintColor={c.noteForeground} />
          <AnchoredMenu
            open={menu}
            onClose={() => setMenu(false)}
            items={[
              { label: t("clone"), icon: "doc.on.doc", onPress: () => duplicateNote(note.id) },
              { label: favLabel, icon: note.favourite ? "star.fill" : "star", onPress: () => toggleFavourite(note.id) },
              { label: t("del"), icon: "trash", destructive: true, onPress: onDelete },
            ]}
          />
        </Pressable>
      </View>
    </View>
  );
}
