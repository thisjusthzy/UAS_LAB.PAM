import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const ONBOARDING_KEY = "nightly_has_seen_onboarding_v1";

export async function getHasSeenOnboarding(): Promise<boolean> {
  try {
    if (Platform.OS === "web") {
      if (typeof window === "undefined") return false;
      return window.localStorage.getItem(ONBOARDING_KEY) === "true";
    }
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === "true";
  } catch {
    return false;
  }
}

export async function setHasSeenOnboarding(seen = true): Promise<void> {
  try {
    const raw = seen ? "true" : "false";
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(ONBOARDING_KEY, raw);
      }
      return;
    }
    await AsyncStorage.setItem(ONBOARDING_KEY, raw);
  } catch {
    // Non-fatal persistence error; keep user flow responsive.
  }
}
