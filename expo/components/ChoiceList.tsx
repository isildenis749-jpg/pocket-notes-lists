import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** One choice out of a short list: plain rows, the chosen one ticked. */
export function ChoiceList<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const c = useThemeColors();
  return (
    <View accessibilityRole="radiogroup">
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <View key={option.value}>
            {index > 0 ? <View className="h-hairline bg-border" /> : null}
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => {
                if (!selected) tick();
                onChange(option.value);
              }}
              className="min-h-[52px] flex-row items-center gap-item py-stack active:opacity-60"
            >
              <Text className={selected ? "flex-1 text-[17px] font-semibold text-primary" : "flex-1 text-[17px]"}>
                {option.label}
              </Text>
              <View className="h-[24px] w-[24px] items-center justify-center">
                {selected ? <SymbolView {...symbolProps("checkmark")} size={22} tintColor={c.primary} /> : null}
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}
