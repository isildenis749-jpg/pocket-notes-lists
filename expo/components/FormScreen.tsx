import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

/** A screen of fields that scrolls, with its one action held at the bottom above the keyboard. */
export function FormScreen({
  children,
  footer,
  underHeader,
}: {
  children: ReactNode;
  footer: ReactNode;
  /** The screen has a native header, which already clears the top edge. */
  underHeader?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      className="bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior={underHeader ? "automatic" : "never"}
        contentContainerStyle={[
          readable,
          {
            flexGrow: 1,
            paddingTop: (underHeader ? 0 : insets.top) + space.inset,
            paddingHorizontal: space.margin,
            paddingBottom: space.group,
          },
        ]}
      >
        {children}
      </ScrollView>
      <View
        style={[
          readable,
          { paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + space.inset },
        ]}
        className="gap-stack"
      >
        {footer}
      </View>
    </KeyboardAvoidingView>
  );
}
