import type { TextInputProps } from "react-native";

import { Input } from "@/components/ui/Input";
import { cleanPin, PIN_MAX } from "@/lib/pin";

/** A box for a numeric PIN: digits only, hidden as they are typed. */
export function PinField({
  value,
  onChange,
  label,
  ...props
}: { value: string; onChange: (pin: string) => void; label: string } & Omit<TextInputProps, "value" | "onChange">) {
  return (
    <Input
      value={value}
      onChangeText={(text) => onChange(cleanPin(text))}
      placeholder={label}
      accessibilityLabel={label}
      keyboardType="number-pad"
      inputMode="numeric"
      secureTextEntry
      maxLength={PIN_MAX}
      autoComplete="off"
      textContentType="none"
      className="min-h-[56px] text-center text-[20px]"
      {...props}
    />
  );
}
