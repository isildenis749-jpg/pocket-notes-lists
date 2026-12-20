import { Redirect, Stack } from "expo-router";
import { useState } from "react";
import { Platform, View } from "react-native";

import { FormScreen } from "@/components/FormScreen";
import { PinField } from "@/components/PinField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useApp } from "@/lib/app";
import { success } from "@/lib/haptics";
import { isValidAnswer, isValidPin, pinsMatch } from "@/lib/pin";
import { useThemeColors } from "@/lib/theme";

import { useEnterNotes } from "./lock";

export default function RecoverScreen() {
  const { isSetUp, unlocked, questionId, verifyAnswer, resetPin, t } = useApp();
  const c = useThemeColors();
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);
  const [verified, setVerified] = useState(false);
  const [pin, setPin] = useState("");
  const [repeat, setRepeat] = useState("");
  useEnterNotes(unlocked);

  if (!isSetUp || !questionId) return <Redirect href="/setup" />;

  const checkAnswer = () => {
    if (!isValidAnswer(answer)) return;
    if (verifyAnswer(answer)) setVerified(true);
    else setWrong(true);
  };
  const save = () => {
    if (!pinsMatch(pin, repeat)) return;
    success();
    resetPin(pin);
  };
  const ready = verified ? pinsMatch(pin, repeat) : isValidAnswer(answer);
  const mismatch = isValidPin(pin) && repeat.length >= pin.length && repeat !== pin;

  return (
    <FormScreen
      underHeader
      footer={
        <Button
          onPress={verified ? save : checkAnswer}
          disabled={!ready}
          accessibilityState={{ disabled: !ready }}
          className={ready ? "min-h-[52px]" : "min-h-[52px] opacity-40"}
        >
          {verified ? t("savePin") : t("continue")}
        </Button>
      }
    >
      <Stack.Screen
        options={{
          headerShown: true,
          title: t("recoverTitle"),
          headerBackTitle: t("back"),
          headerShadowVisible: false,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      {verified ? (
        <View className="gap-item pt-inset">
          <Text accessibilityRole="header" className="text-[22px] font-bold leading-[28px]">
            {t("newPinTitle")}
          </Text>
          <Text className="mb-stack text-[15px] text-muted-foreground">{t("pinHint")}</Text>
          <PinField value={pin} onChange={setPin} label={t("pin")} />
          <PinField value={repeat} onChange={setRepeat} label={t("pinRepeat")} onSubmitEditing={save} />
          {mismatch ? <Text className="text-[15px] text-destructive">{t("pinMismatch")}</Text> : null}
        </View>
      ) : (
        <View className="gap-item pt-inset">
          <Text accessibilityRole="header" className="text-[22px] font-bold leading-[28px]">
            {t(questionId)}
          </Text>
          <Input
            value={answer}
            onChangeText={(value) => {
              setAnswer(value);
              setWrong(false);
            }}
            placeholder={t("answer")}
            accessibilityLabel={t("answer")}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={checkAnswer}
            className="min-h-[56px] text-[17px]"
          />
          {wrong ? (
            <Text accessibilityLiveRegion="polite" className="text-[15px] text-destructive">
              {t("wrongAnswer")}
            </Text>
          ) : null}
        </View>
      )}
    </FormScreen>
  );
}
