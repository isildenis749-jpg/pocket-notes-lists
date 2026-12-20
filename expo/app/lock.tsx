import { Redirect, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { FormScreen } from "@/components/FormScreen";
import { PinField } from "@/components/PinField";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useApp } from "@/lib/app";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** Leaves the lock or recovery screens for the notes, with nothing left behind them. */
export function useEnterNotes(unlocked: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!unlocked) return;
    if (router.canDismiss()) router.dismissAll();
    router.replace("/");
  }, [unlocked, router]);
}

export default function LockScreen() {
  const { isSetUp, unlocked, unlock, t } = useApp();
  const router = useRouter();
  const c = useThemeColors();
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);
  useEnterNotes(unlocked);

  if (!isSetUp) return <Redirect href="/setup" />;

  const submit = () => {
    if (!pin) return;
    if (!unlock(pin)) {
      setWrong(true);
      setPin("");
    }
  };

  return (
    <FormScreen
      footer={
        <Button variant="ghost" onPress={() => router.push("/recover")}>
          {t("forgot")}
        </Button>
      }
    >
      <View className="flex-1 justify-center gap-item">
        <View className="mb-inset items-center gap-stack">
          <SymbolView {...symbolProps("lock.fill")} size={28} tintColor={c.primary} />
          <Text className="text-[40px] font-extrabold leading-[48px] tracking-tighter">Tuck</Text>
        </View>
        <Text accessibilityRole="header" className="text-center text-[17px] text-muted-foreground">
          {t("lockTitle")}
        </Text>
        <PinField
          value={pin}
          onChange={(value) => {
            setPin(value);
            if (value) setWrong(false);
          }}
          label={t("pin")}
          onSubmitEditing={submit}
        />
        {wrong ? (
          <Text accessibilityLiveRegion="polite" className="text-center text-[15px] text-destructive">
            {t("wrongPin")}
          </Text>
        ) : null}
        <Button onPress={submit} className="min-h-[52px]">
          {t("unlock")}
        </Button>
      </View>
    </FormScreen>
  );
}
