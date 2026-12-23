import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { supabase } from "../supabase";

export interface RoutineItem {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
}

export interface DayRecord {
  date: string;
  completed: number;
  total: number;
}

interface RoutineStore {
  items: RoutineItem[];
  history: DayRecord[];
  loading: boolean;
  addItem: (title: string) => Promise<void>;
  toggleItem: (id: string) => Promise<void>;
  editItem: (id: string, title: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  resetDaily: () => Promise<void>;
}

const DEFAULT_TITLES = [
  "Mandi atau membersihkan wajah",
  "Menyikat gigi",
  "Merapikan kamar",
  "Membaca buku",
  "Menyiapkan barang untuk besok",
];

const SEEDED_KEY_PREFIX = "nightly_routines_seeded_v1_";

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const RoutineContext = createContext<RoutineStore | null>(null);

export function RoutineProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<RoutineItem[]>([]);
  const [history, setHistory] = useState<DayRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const isSeedingRef = useRef<string | null>(null);
  const activeUserIdRef = useRef<string | null>(null);

  const updateTodayHistory = useCallback((nextItems: RoutineItem[]) => {
    const today = getLocalDateKey();
    const record: DayRecord = {
      date: today,
      completed: nextItems.filter((i) => i.completed).length,
      total: nextItems.length,
    };
    setHistory((prev) => {
      const updated = prev.filter((r) => r.date !== today).concat(record);
      return updated.sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
    });
  }, []);

  const fetchRoutines = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      activeUserIdRef.current = null;
      isSeedingRef.current = null;
      setItems([]);
      setHistory([]);
      setLoading(false);
      return;
    }

    if (activeUserIdRef.current !== user.id) {
      activeUserIdRef.current = user.id;
      setItems([]);
      setHistory([]);
    }

    const { data, error } = await supabase
      .from("routines")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (activeUserIdRef.current !== user.id) {
      setLoading(false);
      return;
    }

    if (!error && data) {
      const seededKey = `${SEEDED_KEY_PREFIX}${user.id}`;
      const alreadySeeded =
        isSeedingRef.current === user.id ||
        (await AsyncStorage.getItem(seededKey)) === "true";

      if (data.length === 0 && !alreadySeeded) {
        isSeedingRef.current = user.id;
        const defaults = DEFAULT_TITLES.map((title) => ({
          user_id: user.id,
          title,
          completed: false,
        }));
        const { data: inserted, error: insertError } = await supabase
          .from("routines")
          .insert(defaults)
          .select();

        if (!insertError && inserted) {
          await AsyncStorage.setItem(seededKey, "true");
          const mapped = inserted.map((row) => ({
            id: row.id,
            title: row.title,
            completed: row.completed,
            completedAt: row.completed_at || undefined,
          }));
          setItems(mapped);
          updateTodayHistory(mapped);
        }
      } else {
        if (data.length > 0) {
          isSeedingRef.current = user.id;
          await AsyncStorage.setItem(seededKey, "true");
        }
        const mapped = data.map((row) => ({
          id: row.id,
          title: row.title,
          completed: row.completed,
          completedAt: row.completed_at || undefined,
        }));
        setItems(mapped);
        updateTodayHistory(mapped);
      }
    }
    setLoading(false);
  }, [updateTodayHistory]);

  useEffect(() => {
    void fetchRoutines();

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      void fetchRoutines();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [fetchRoutines]);

  const addItem = useCallback(
    async (title: string) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !title.trim()) return;

      const { data, error } = await supabase
        .from("routines")
        .insert({ user_id: user.id, title: title.trim(), completed: false })
        .select()
        .single();

      if (!error && data) {
        await AsyncStorage.setItem(`${SEEDED_KEY_PREFIX}${user.id}`, "true");
        setItems((prev) => {
          const next = [
            ...prev,
            { id: data.id, title: data.title, completed: data.completed },
          ];
          updateTodayHistory(next);
          return next;
        });
      }
    },
    [updateTodayHistory],
  );

  const toggleItem = useCallback(
    async (id: string) => {
      const target = items.find((i) => i.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;
      const nextCompletedAt = nextCompleted ? new Date().toISOString() : null;

      setItems((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? {
                ...item,
                completed: nextCompleted,
                completedAt: nextCompletedAt || undefined,
              }
            : item,
        );
        updateTodayHistory(next);
        return next;
      });

      await supabase
        .from("routines")
        .update({ completed: nextCompleted, completed_at: nextCompletedAt })
        .eq("id", id);
    },
    [items, updateTodayHistory],
  );

  const editItem = useCallback(async (id: string, title: string) => {
    if (!title.trim()) return;

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, title: title.trim() } : item,
      ),
    );

    await supabase
      .from("routines")
      .update({ title: title.trim() })
      .eq("id", id);
  }, []);

  const deleteItem = useCallback(
    async (id: string) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        isSeedingRef.current = user.id;
        await AsyncStorage.setItem(`${SEEDED_KEY_PREFIX}${user.id}`, "true");
      }

      setItems((prev) => {
        const next = prev.filter((item) => item.id !== id);
        updateTodayHistory(next);
        return next;
      });

      await supabase.from("routines").delete().eq("id", id);
    },
    [updateTodayHistory],
  );

  const resetDaily = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const next = items.map((item) => ({
      ...item,
      completed: false,
      completedAt: undefined,
    }));

    setItems(next);
    updateTodayHistory(next);

    await supabase
      .from("routines")
      .update({ completed: false, completed_at: null })
      .eq("user_id", user.id);
  }, [items, updateTodayHistory]);

  return (
    <RoutineContext.Provider
      value={{
        items,
        history,
        loading,
        addItem,
        toggleItem,
        editItem,
        deleteItem,
        resetDaily,
      }}
    >
      {children}
    </RoutineContext.Provider>
  );
}

export function useRoutine(): RoutineStore {
  const ctx = useContext(RoutineContext);
  if (!ctx) throw new Error("useRoutine must be used within RoutineProvider");
  return ctx;
}