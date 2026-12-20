import { Image } from "expo-image";
import { Redirect } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { ChoiceList } from "@/components/ChoiceList";
import { FormScreen } from "@/components/FormScreen";
import { PinField } from "@/components/PinField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useApp } from "@/lib/app";
import { success } from "@/lib/haptics";
import { LANGUAGES, QUESTION_IDS, type QuestionId } from "@/lib/i18n";
import { isValidAnswer, isValidPin, pinsMatch } from "@/lib/pin";

const STEPS = 4;

export default function SetupScreen() {
  const { isSetUp, t, lang, setLang, completeSetup } = useApp();
  const [step, setStep] = useState(0);
  const [pin, setPin] = useState("");
  const [repeat, setRepeat] = useState("");
  const [questionId, setQuestionId] = useState<QuestionId>("q1");
  const [answer, setAnswer] = useState("");

  if (isSetUp) return <Redirect href="/" />;

  const canGoOn = step === 2 ? pinsMatch(pin, repeat) : step === 3 ? isValidAnswer(answer) : true;
  const mismatch = isValidPin(pin) && repeat.length >= pin.length && repeat !== pin;

  const next = () => {
    if (!canGoOn) return;
    if (step < STEPS - 1) {
      setStep(step + 1);
      return;
    }
    success();
    completeSetup(pin, questionId, answer);
  };

  return (
    <FormScreen
      footer={
        <>
          <Button
            onPress={next}
            disabled={!canGoOn}
            accessibilityState={{ disabled: !canGoOn }}
            className={canGoOn ? "min-h-[52px]" : "min-h-[52px] opacity-40"}
          >
            {t("next")}
          </Button>
          {step > 0 ? (
            <Button variant="ghost" onPress={() => setStep(step - 1)}>
              {t("back")}
            </Button>
          ) : null}
        </>
      }
    >
      <View
        className="flex-row gap-stack"
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: STEPS, now: step + 1 }}
      >
        {Array.from({ length: STEPS }, (_, i) => (
          <View key={i} className={i <= step ? "h-[4px] flex-1 rounded-full bg-primary" : "h-[4px] flex-1 rounded-full bg-muted"} />
        ))}
      </View>

      {step === 0 ? (
        <View className="flex-1 items-center justify-center gap-item py-group">
          <View className="overflow-hidden rounded-hero">
            <Image
              source={require("../assets/pad.jpg")}
              contentFit="cover"
              accessibilityLabel=""
              style={{ width: 232, height: 232 }}
            />
          </View>
          <Text accessibilityRole="header" className="mt-item text-[56px] font-extrabold leading-[66px] tracking-tighter">
            Tuck
          </Text>
          <Text className="text-center text-[22px] font-semibold leading-[28px]">{t("welcomeLine")}</Text>
          <Text className="text-center text-[15px] text-muted-foreground">{t("welcomeSub")}</Text>
        </View>
      ) : null}

      {step === 1 ? (
        <View className="pt-group">
          <Text accessibilityRole="header" className="mb-item text-[28px] font-bold leading-[34px]">
            {t("langTitle")}
          </Text>
          <ChoiceList
            options={LANGUAGES.map((l) => ({ value: l.code, label: l.name }))}
            value={lang}
            onChange={setLang}
          />
        </View>
      ) : null}

      {step === 2 ? (
        <View className="gap-item pt-group">
          <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px]">
            {t("pinTitle")}
          </Text>
          <Text className="mb-stack text-[15px] text-muted-foreground">{t("pinHint")}</Text>
          <PinField value={pin} onChange={setPin} label={t("pin")} />
          <PinField value={repeat} onChange={setRepeat} label={t("pinRepeat")} onSubmitEditing={next} />
          {mismatch ? <Text className="text-[15px] text-destructive">{t("pinMismatch")}</Text> : null}
        </View>
      ) : null}

      {step === 3 ? (
        <View className="pt-group">
          <Text accessibilityRole="header" className="text-[28px] font-bold leading-[34px]">
            {t("recTitle")}
          </Text>
          <Text className="mb-item mt-stack text-[15px] text-muted-foreground">{t("recHint")}</Text>
          <ChoiceList
            options={QUESTION_IDS.map((id) => ({ value: id, label: t(id) }))}
            value={questionId}
            onChange={setQuestionId}
          />
          <Input
            value={answer}
            onChangeText={setAnswer}
            placeholder={t("answer")}
            accessibilityLabel={t("answer")}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={next}
            className="mt-inset min-h-[56px] text-[17px]"
          />
        </View>
      ) : null}
    </FormScreen>
  );
}
