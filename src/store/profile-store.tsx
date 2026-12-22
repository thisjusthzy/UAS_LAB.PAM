import { supabase } from "@/supabase";
import {
  cancelScheduledReminder,
  scheduleDailyBedtimeReminder,
} from "@/utils/reminder-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { User } from "@supabase/supabase-js";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

export interface UserProfileState {
  userId: string | null;
  email: string;
  nickname: string;
  avatarUri: string | null;
  bedtime: string; // "HH:MM" 24-hour format
  reminderEnabled: boolean;
  reminderTime: string; // "HH:MM" 24-hour format
  reminderNotificationId: string | null;
  loading: boolean;
}

interface UpdateProfileInput {
  nickname: string;
  avatarUri?: string | null;
}

interface UpdateReminderInput {
  enabled: boolean;
  time: string; // "HH:MM"
}

interface UserProfileContextValue extends UserProfileState {
  refreshProfile: () => Promise<void>;
  updateProfile: (
    input: UpdateProfileInput,
  ) => Promise<{ ok: boolean; error?: string }>;
  updateBedtime: (
    bedtimeHHMM: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  updateReminder: (
    input: UpdateReminderInput,
  ) => Promise<{ ok: boolean; error?: string }>;
  clearProfileState: () => void;
}

const DEFAULT_BEDTIME = "22:30";
const DEFAULT_REMINDER_TIME = "22:00";

const EMPTY_STATE: UserProfileState = {
  userId: null,
  email: "",
  nickname: "",
  avatarUri: null,
  bedtime: DEFAULT_BEDTIME,
  reminderEnabled: false,
  reminderTime: DEFAULT_REMINDER_TIME,
  reminderNotificationId: null,
  loading: true,
};

function storageKey(userId: string, field: string) {
  return `nightly_profile_${field}_${userId}`;
}

async function readLocal(key: string): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(key);
    }
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

async function writeLocal(key: string, value: string | null): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (typeof window === "undefined") return;
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
      return;
    }
    if (value === null) await AsyncStorage.removeItem(key);
    else await AsyncStorage.setItem(key, value);
  } catch {
    // Non-fatal storage error
  }
}

function extractNicknameFromUser(user: User): string {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;

  if (typeof meta.nickname === "string" && meta.nickname.trim()) {
    return meta.nickname.trim();
  }
  if (typeof meta.given_name === "string" && meta.given_name.trim()) {
    return meta.given_name.trim();
  }
  const fullName =
    typeof meta.full_name === "string"
      ? meta.full_name
      : typeof meta.name === "string"
        ? meta.name
        : "";
  if (fullName.trim()) {
    return fullName.trim().split(/\s+/)[0];
  }
  return "";
}

function extractAvatarFromUser(user: User): string | null {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  if (typeof meta.avatar_url === "string" && meta.avatar_url.trim()) {
    return meta.avatar_url.trim();
  }
  if (typeof meta.picture === "string" && meta.picture.trim()) {
    return meta.picture.trim();
  }
  return null;
}

function extractBedtimeFromUser(user: User): string | null {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  if (
    typeof meta.target_bedtime === "string" &&
    /^\d{2}:\d{2}$/.test(meta.target_bedtime.trim())
  ) {
    return meta.target_bedtime.trim();
  }
  return null;
}

function parseHHMM(hhmm: string): { hour: number; minute: number } {
  const parts = hhmm.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  return {
    hour: Number.isFinite(h) && h >= 0 && h <= 23 ? h : 22,
    minute: Number.isFinite(m) && m >= 0 && m <= 59 ? m : 0,
  };
}

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<UserProfileState>(EMPTY_STATE);
  const activeUserIdRef = useRef<string | null>(null);

  const loadForUser = useCallback(async (user: User | null) => {
    if (!user) {
      activeUserIdRef.current = null;
      setState({
        ...EMPTY_STATE,
        loading: false,
      });
      return;
    }

    const uid = user.id;
    if (activeUserIdRef.current !== uid) {
      activeUserIdRef.current = uid;
      setState({
        ...EMPTY_STATE,
        userId: uid,
        email: user.email ?? "",
        nickname: extractNicknameFromUser(user),
        loading: true,
      });
    }

    const [localAvatar, localBedtime, localReminderRaw] = await Promise.all([
      readLocal(storageKey(uid, "avatar")),
      readLocal(storageKey(uid, "bedtime")),
      readLocal(storageKey(uid, "reminder")),
    ]);

    if (activeUserIdRef.current !== uid) return;

    const metaNickname = extractNicknameFromUser(user);
    const metaAvatar = extractAvatarFromUser(user);
    const metaBedtime = extractBedtimeFromUser(user);

    let reminderEnabled = false;
    let reminderTime = DEFAULT_REMINDER_TIME;
    let reminderNotificationId: string | null = null;

    if (localReminderRaw) {
      try {
        const parsed = JSON.parse(localReminderRaw) as {
          enabled?: boolean;
          time?: string;
          notificationId?: string | null;
        };
        reminderEnabled = Boolean(parsed.enabled);
        if (
          typeof parsed.time === "string" &&
          /^\d{2}:\d{2}$/.test(parsed.time)
        ) {
          reminderTime = parsed.time;
        }
        reminderNotificationId = parsed.notificationId ?? null;
      } catch {
        // Ignore corrupted cache
      }
    }

    setState({
      userId: uid,
      email: user.email ?? "",
      nickname: metaNickname,
      avatarUri: localAvatar || metaAvatar || null,
      bedtime: localBedtime ?? metaBedtime ?? DEFAULT_BEDTIME,
      reminderEnabled,
      reminderTime,
      reminderNotificationId,
      loading: false,
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    await loadForUser(user);
  }, [loadForUser]);

  const clearProfileState = useCallback(() => {
    activeUserIdRef.current = null;
    setState({
      ...EMPTY_STATE,
      loading: false,
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      void loadForUser(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === "SIGNED_OUT" || !session) {
        clearProfileState();
        return;
      }
      void loadForUser(session.user);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [clearProfileState, loadForUser]);

  const updateProfile = useCallback(
    async ({ nickname, avatarUri }: UpdateProfileInput) => {
      const cleanName = nickname.trim();
      const uid = activeUserIdRef.current;
      if (!uid) {
        return { ok: false, error: "No active account session found." };
      }

      try {
        const { data, error } = await supabase.auth.updateUser({
          data: { nickname: cleanName },
        });
        if (error) {
          return { ok: false, error: error.message };
        }

        const nextAvatar =
          avatarUri === undefined ? state.avatarUri : avatarUri;
        if (avatarUri !== undefined) {
          await writeLocal(storageKey(uid, "avatar"), avatarUri);
        }

        if (activeUserIdRef.current === uid) {
          setState((prev) => ({
            ...prev,
            nickname: extractNicknameFromUser(data.user) || cleanName,
            avatarUri: nextAvatar ?? null,
          }));
        }

        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error ? err.message : "Failed to update profile.",
        };
      }
    },
    [state.avatarUri],
  );

  const updateBedtime = useCallback(async (bedtimeHHMM: string) => {
    const uid = activeUserIdRef.current;
    if (!uid) {
      return { ok: false, error: "No active account session found." };
    }

    try {
      await writeLocal(storageKey(uid, "bedtime"), bedtimeHHMM);
      const { error } = await supabase.auth.updateUser({
        data: { target_bedtime: bedtimeHHMM },
      });
      if (error) {
        return { ok: false, error: error.message };
      }

      if (activeUserIdRef.current === uid) {
        setState((prev) => ({ ...prev, bedtime: bedtimeHHMM }));
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to save bedtime goal.",
      };
    }
  }, []);

  const updateReminder = useCallback(
    async ({ enabled, time }: UpdateReminderInput) => {
      const uid = activeUserIdRef.current;
      if (!uid) {
        return { ok: false, error: "No active account session found." };
      }

      let notificationId: string | null = null;

      if (enabled) {
        const { hour, minute } = parseHHMM(time);
        const result = await scheduleDailyBedtimeReminder(
          hour,
          minute,
          state.reminderNotificationId,
        );
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
        notificationId = result.notificationId ?? null;
      } else {
        await cancelScheduledReminder(state.reminderNotificationId);
      }

      await writeLocal(
        storageKey(uid, "reminder"),
        JSON.stringify({ enabled, time, notificationId }),
      );

      if (activeUserIdRef.current === uid) {
        setState((prev) => ({
          ...prev,
          reminderEnabled: enabled,
          reminderTime: time,
          reminderNotificationId: notificationId,
        }));
      }

      return { ok: true };
    },
    [state.reminderNotificationId],
  );

  return (
    <UserProfileContext.Provider
      value={{
        ...state,
        refreshProfile,
        updateProfile,
        updateBedtime,
        updateReminder,
        clearProfileState,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile(): UserProfileContextValue {
  const ctx = useContext(UserProfileContext);
  if (!ctx) {
    throw new Error("useUserProfile must be used within UserProfileProvider");
  }
  return ctx;
}
