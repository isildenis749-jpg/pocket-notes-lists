import { LinearGradient } from "expo-linear-gradient";
import { Redirect, Stack, useRouter } from "expo-router";
import { FlatList, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeaderActions } from "@/components/native";
import { NoteCard } from "@/components/NoteCard";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import { useApp } from "@/lib/app";
import { useColumns } from "@/lib/layout";
import type { Note } from "@/lib/notes";
import { depth, space, useAppColorScheme, useThemeColors } from "@/lib/theme";

const BAR = 52 + space.item + space.item;

export default function NotesScreen() {
  const { isSetUp, unlocked, t, notes, addNote, deleteNote, restoreNote, removeExamples, lock } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const toast = useToast();
  const { columns, width } = useColumns(130);
  useToastClearance(BAR);

  if (!isSetUp) return <Redirect href="/setup" />;
  if (!unlocked) return <Redirect href="/lock" />;

  const open = (note: Note) => router.push({ pathname: "/note/[id]", params: { id: note.id } });
  const create = (type: Note["type"]) => open(addNote(type));
  const remove = (note: Note) => {
    const removed = deleteNote(note.id);
    if (removed) toast.show({ message: t("deleted"), action: { label: t("undo"), onPress: () => restoreNote(removed) } });
  };
  const hasExamples = notes.some((note) => note.example);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t("notes"),
          headerLargeTitleEnabled: true,
          headerShadowVisible: false,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <FlatList
        key={columns}
        className="flex-1 bg-background"
        data={notes}
        keyExtractor={(note) => note.id}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: space.item, alignItems: "flex-start" } : undefined}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          flexGrow: 1,
          gap: space.item,
          paddingHorizontal: space.margin,
          paddingTop: space.item,
          paddingBottom: BAR + insets.bottom + space.group,
        }}
        renderItem={({ item }) => (
          <NoteCard note={item} width={width} onOpen={() => open(item)} onDelete={() => remove(item)} />
        )}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center gap-stack py-pause">
            <Text accessibilityRole="header" className="text-center text-[22px] font-bold">
              {t("emptyTitle")}
            </Text>
            <Text className="text-center text-[15px] text-muted-foreground">{t("emptyBody")}</Text>
          </View>
        }
        ListFooterComponent={
          hasExamples ? (
            <View className="mt-item flex-row flex-wrap items-center justify-center gap-x-stack">
              <Text className="text-[13px] text-muted-foreground">{t("examples")}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={removeExamples}
                className="min-h-[44px] justify-center active:opacity-60"
              >
                <Text className="text-[13px] font-semibold text-primary">{t("removeExamples")}</Text>
              </Pressable>
            </View>
          ) : undefined
        }
      />
      {/* The list is the screen's first view, with no wrapper: iOS collapses the large title only then. */}
      <HeaderActions actions={[{ icon: "lock", label: t("lock"), onPress: lock }]} />
      <View pointerEvents="box-none" className="absolute bottom-0 left-0 right-0">
        <LinearGradient
          pointerEvents="none"
          colors={[`${c.background}00`, c.background]}
          style={{ height: space.group }}
        />
        <View
          className="flex-row gap-item bg-background px-margin"
          style={{ paddingBottom: insets.bottom + space.item }}
        >
          <Button onPress={() => create("note")} className="min-h-[52px] flex-1" style={depth[scheme]}>
            {t("newNote")}
          </Button>
          <Button variant="tinted" onPress={() => create("list")} className="min-h-[52px] flex-1">
            {t("newList")}
          </Button>
        </View>
      </View>
    </>
  );
}
