import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#121a2e",
    card: "#f4f5f7",
    cardForeground: "#121a2e",
    primary: "#1f3a93",
    primaryForeground: "#ffffff",
    secondary: "#eeeff2",
    secondaryForeground: "#121a2e",
    muted: "#eeeff2",
    mutedForeground: "#5a6072",
    destructive: "#c8102e",
    destructiveForeground: "#ffffff",
    border: "#e4e6ea",
    input: "#eeeff2",
    note: "#fbe372",
    noteForeground: "#1b2238",
    noteMuted: "#5c5326",
  },
  dark: {
    background: "#0e1220",
    foreground: "#f1f3f8",
    card: "#181d2e",
    cardForeground: "#f1f3f8",
    primary: "#8fa8ff",
    primaryForeground: "#0e1220",
    secondary: "#222840",
    secondaryForeground: "#f1f3f8",
    muted: "#222840",
    mutedForeground: "#a0a7bd",
    destructive: "#ff6b6b",
    destructiveForeground: "#0e1220",
    border: "#2a3048",
    input: "#222840",
    note: "#ead25a",
    noteForeground: "#1b2238",
    noteMuted: "#544b1e",
  },
} as const;

// The idea: every note is a canary sheet set down on the desk; the app moves like paper being set down.
// Depth for a sheet or whatever floats: a faint ink ring and a low shadow; a white ring alone in the dark.
export const depth = {
  light: { boxShadow: "0 0 0 1px #121a2e12, 0 2px 6px #121a2e1c" },
  dark: { boxShadow: "0 0 0 1px #ffffff1a" },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
