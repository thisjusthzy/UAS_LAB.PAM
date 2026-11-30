// Nightly Routine Store — AsyncStorage-backed state management

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface RoutineItem {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string; // ISO date string
}

export interface DayRecord {
  date: string; // YYYY-MM-DD
  completed: number;
  total: number;
}

interface RoutineStore {
  items: RoutineItem[];
  history: DayRecord[];
  addItem: (title: string) => void;
  toggleItem: (id: string) => void;
  editItem: (id: string, title: string) => void;
  deleteItem: (id: string) => void;
  resetDaily: () => void;
}

const STORAGE_KEY = '@nightly_routine_v2';
const HISTORY_KEY = '@nightly_history_v2';

const DEFAULT_ITEMS: RoutineItem[] = [
  { id: '1', title: 'Mandi atau membersihkan wajah', completed: false },
  { id: '2', title: 'Menyikat gigi', completed: false },
  { id: '3', title: 'Merapikan kamar', completed: false },
  { id: '4', title: 'Membaca buku', completed: false },
  { id: '5', title: 'Menyiapkan barang untuk besok', completed: false },
];

const RoutineContext = createContext<RoutineStore | null>(null);

export function RoutineProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<RoutineItem[]>(DEFAULT_ITEMS);
  const [history, setHistory] = useState<DayRecord[]>([]);

  // Load persisted data
  useEffect(() => {
    (async () => {
      try {
        const [rawItems, rawHistory] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(HISTORY_KEY),
        ]);
        if (rawItems) setItems(JSON.parse(rawItems));
        if (rawHistory) setHistory(JSON.parse(rawHistory));
      } catch {}
    })();
  }, []);

  // Persist items whenever they change and record history
  const persist = useCallback(async (nextItems: RoutineItem[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
      // Update today's history record
      const today = new Date().toISOString().slice(0, 10);
      const record: DayRecord = {
        date: today,
        completed: nextItems.filter(i => i.completed).length,
        total: nextItems.length,
      };
      setHistory(prev => {
        const updated = prev.filter(r => r.date !== today).concat(record);
        const sorted = updated.sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
        AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(sorted)).catch(() => {});
        return sorted;
      });
    } catch {}
  }, []);

  const addItem = useCallback((title: string) => {
    setItems(prev => {
      const next: RoutineItem[] = [
        ...prev,
        { id: Date.now().toString(), title: title.trim(), completed: false },
      ];
      persist(next);
      return next;
    });
  }, [persist]);

  const toggleItem = useCallback((id: string) => {
    setItems(prev => {
      const next = prev.map(item =>
        item.id === id
          ? { ...item, completed: !item.completed, completedAt: !item.completed ? new Date().toISOString() : undefined }
          : item
      );
      persist(next);
      return next;
    });
  }, [persist]);

  const editItem = useCallback((id: string, title: string) => {
    setItems(prev => {
      const next = prev.map(item => item.id === id ? { ...item, title: title.trim() } : item);
      persist(next);
      return next;
    });
  }, [persist]);

  const deleteItem = useCallback((id: string) => {
    setItems(prev => {
      const next = prev.filter(item => item.id !== id);
      persist(next);
      return next;
    });
  }, [persist]);

  const resetDaily = useCallback(() => {
    setItems(prev => {
      const next = prev.map(item => ({ ...item, completed: false, completedAt: undefined }));
      persist(next);
      return next;
    });
  }, [persist]);

  return (
    <RoutineContext.Provider value={{ items, history, addItem, toggleItem, editItem, deleteItem, resetDaily }}>
      {children}
    </RoutineContext.Provider>
  );
}

export function useRoutine(): RoutineStore {
  const ctx = useContext(RoutineContext);
  if (!ctx) throw new Error('useRoutine must be used within RoutineProvider');
  return ctx;
}
