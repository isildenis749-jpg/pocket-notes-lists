import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

// The phone's encrypted store. Quick view has none, and an app shell built before this package was added lacks it:
// there the value is kept in the app's ordinary on-device storage instead.
const hasSecureStore = Platform.OS !== "web" && requireOptionalNativeModule("ExpoSecureStore") != null;

function store(): typeof import("expo-secure-store") {
  return require("expo-secure-store");
}

export async function secureGet(key: string): Promise<string | null> {
  if (hasSecureStore) {
    const value = await store().getItemAsync(key);
    if (value != null) return value;
  }
  return AsyncStorage.getItem(key);
}

export async function secureSet(key: string, value: string): Promise<void> {
  if (hasSecureStore) {
    await store().setItemAsync(key, value);
    await AsyncStorage.removeItem(key);
    return;
  }
  await AsyncStorage.setItem(key, value);
}
