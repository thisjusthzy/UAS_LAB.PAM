import { C, F, R, S, shadow } from "@/constants/nightly-theme";
import type { RoutineItem } from "@/store/routine-store";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export type NightSessionStage = "accept" | "timer" | "congrats" | null;

const PRESET_MINUTES = [1, 3, 5, 10, 15];

interface NightSessionModalsProps {
  stage: NightSessionStage;
  items: RoutineItem[];
  startItemId?: string | null;
  defaultMinutes?: number;
  autoAdvanceOnZero?: boolean;
  onClose: () => void;
  onStartTimer: () => void;
  onCompleteItem: (id: string) => Promise<void> | void;
  onFinishSession: () => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function splitClock(totalSeconds: number): { mins: string; secs: string } {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.min(99, Math.floor(safe / 60));
  const secs = safe % 60;
  return {
    mins: String(mins).padStart(2, "0"),
    secs: String(secs).padStart(2, "0"),
  };
}

export function NightSessionModals({
  stage,
  items,
  startItemId = null,
  defaultMinutes = 5,
  autoAdvanceOnZero = true,
  onClose,
  onStartTimer,
  onCompleteItem,
  onFinishSession,
}: NightSessionModalsProps) {
  const pendingItems = useMemo(() => {
    const pending = items.filter((i) => !i.completed);
    if (!startItemId) return pending;

    const idx = pending.findIndex((i) => i.id === startItemId);
    if (idx <= 0) return pending;

    return [...pending.slice(idx), ...pending.slice(0, idx)];
  }, [items, startItemId]);

  const initialSeconds = Math.max(1, defaultMinutes) * 60;
  const initialSplit = splitClock(initialSeconds);

  const [sessionDurationSeconds, setSessionDurationSeconds] =
    useState(initialSeconds);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [minsInput, setMinsInput] = useState(initialSplit.mins);
  const [secsInput, setSecsInput] = useState(initialSplit.secs);
  const [isRunning, setIsRunning] = useState(true);
  const [isDoneZero, setIsDoneZero] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zeroHandledRef = useRef(false);
  const mountedRef = useRef(true);
  const pendingRef = useRef(pendingItems);
  pendingRef.current = pendingItems;

  const durationRef = useRef(sessionDurationSeconds);
  durationRef.current = sessionDurationSeconds;

  const onCompleteRef = useRef(onCompleteItem);
  onCompleteRef.current = onCompleteItem;
  const onFinishRef = useRef(onFinishSession);
  onFinishRef.current = onFinishSession;

  const clearTimers = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, []);

  useEffect(() => {
    clearTimers();
    zeroHandledRef.current = false;
    setSubmitting(false);

    if (stage !== "timer") {
      setIsRunning(false);
      setIsDoneZero(false);
      return;
    }

    const baseSecs = Math.max(1, defaultMinutes) * 60;
    const split = splitClock(baseSecs);
    setSessionDurationSeconds(baseSecs);
    setCurrentIndex(0);
    setSecondsLeft(baseSecs);
    setMinsInput(split.mins);
    setSecsInput(split.secs);
    setIsDoneZero(false);
    setIsRunning(true);
  }, [stage, defaultMinutes, startItemId]);

  const applyCustomSeconds = (nextSeconds: number, startNow = true) => {
    const safeSecs = Math.max(
      1,
      Math.min(99 * 60 + 59, Math.floor(nextSeconds)),
    );
    const split = splitClock(safeSecs);
    clearTimers();
    zeroHandledRef.current = false;
    setSessionDurationSeconds(safeSecs);
    setSecondsLeft(safeSecs);
    setMinsInput(split.mins);
    setSecsInput(split.secs);
    setIsDoneZero(false);
    setIsRunning(startNow);
  };

  const applyManualInput = (rawMins: string, rawSecs: string) => {
    const m = Math.max(
      0,
      Math.min(99, parseInt(rawMins.replace(/\D/g, "") || "0", 10)),
    );
    const s = Math.max(
      0,
      Math.min(59, parseInt(rawSecs.replace(/\D/g, "") || "0", 10)),
    );
    const total = m * 60 + s;
    if (total <= 0) {
      applyCustomSeconds(60, false);
      return;
    }
    applyCustomSeconds(total, false);
  };

  const activeItem = pendingItems[currentIndex] ?? pendingItems[0] ?? null;

  const handleCompleteCurrent = async (goNext: boolean) => {
    if (submitting) return;
    clearTimers();
    setIsRunning(false);
    setSubmitting(true);

    try {
      const current = pendingRef.current[currentIndex] ?? pendingRef.current[0];
      if (current) {
        await onCompleteRef.current(current.id);
      }
      if (!mountedRef.current) return;

      const remainingAfter = items.filter(
        (i) => !i.completed && i.id !== current?.id,
      );

      if (!goNext || remainingAfter.length === 0) {
        onFinishRef.current();
        return;
      }

      const nextSecs = durationRef.current;
      const split = splitClock(nextSecs);
      zeroHandledRef.current = false;
      setCurrentIndex(0);
      setSecondsLeft(nextSecs);
      setMinsInput(split.mins);
      setSecsInput(split.secs);
      setIsDoneZero(false);
      setIsRunning(true);
    } finally {
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  useEffect(() => {
    if (stage !== "timer" || !isRunning || isDoneZero) return;

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        clearTimers();
        setIsRunning(false);
        setIsDoneZero(true);
        return 0;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [stage, isRunning, isDoneZero]);

  useEffect(() => {
    if (stage !== "timer" || !isDoneZero || zeroHandledRef.current) return;
    zeroHandledRef.current = true;

    if (!autoAdvanceOnZero) return;

    advanceTimeoutRef.current = setTimeout(() => {
      void handleCompleteCurrent(true);
    }, 900);

    return () => {
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current);
        advanceTimeoutRef.current = null;
      }
    };
  }, [stage, isDoneZero, autoAdvanceOnZero]);

  const handleSkip = () => {
    clearTimers();
    zeroHandledRef.current = false;
    setIsDoneZero(false);

    if (pendingItems.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % pendingItems.length);
    }
    const nextSecs = sessionDurationSeconds;
    const split = splitClock(nextSecs);
    setSecondsLeft(nextSecs);
    setMinsInput(split.mins);
    setSecsInput(split.secs);
    setIsRunning(true);
  };

  if (!stage) return null;

  return (
    <>
      {/* 1. Accept Modal */}
      <Modal
        visible={stage === "accept"}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={s.backdrop}>
          <View style={s.card}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={s.scrollContent}
            >
              <Text style={s.tag}>NIGHT SESSION</Text>
              <Text style={s.title}>Ready for your night routine?</Text>
              <Text style={s.desc}>
                {pendingItems.length > 0
                  ? `${pendingItems.length} aktivitas tersisa. Durasi awal ${formatClock(sessionDurationSeconds)} per aktivitas.`
                  : "Semua aktivitas malam ini sudah selesai."}
              </Text>

              <View style={s.row}>
                <TouchableOpacity style={s.ghostBtn} onPress={onClose}>
                  <Text style={s.ghostText}>Later</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.primaryBtn}
                  onPress={
                    pendingItems.length > 0 ? onStartTimer : onFinishSession
                  }
                >
                  <Text style={s.primaryText}>
                    {pendingItems.length > 0 ? "Start Timer" : "See Summary"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 2. Activity Timer Modal */}
      <Modal
        visible={stage === "timer"}
        transparent
        animationType="fade"
        onRequestClose={() => {
          clearTimers();
          onClose();
        }}
      >
        <View style={s.backdrop}>
          <View style={s.card}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={s.scrollContent}
            >
              <Text style={s.tag}>
  ACTIVITY {pendingItems.length ? `${currentIndex + 1} / ${pendingItems.length}` : ""}
</Text>
              <Text style={s.title} numberOfLines={2}>
                {activeItem?.title ?? "Night Activity"}
              </Text>

              <View style={s.clockBox}>
                <Text style={s.clockText}>{formatClock(secondsLeft)}</Text>
                <Text style={s.statusText}>
                  {isDoneZero
                    ? autoAdvanceOnZero
                      ? "Waktu habis — menyimpan & lanjut..."
                      : "Waktu habis (00:00)"
                    : isRunning
                      ? "Berjalan..."
                      : "Dijeda"}
                </Text>
              </View>

              {/* Preset Cepat (Rata Tengah) */}
              <View style={s.presetRow}>
                {PRESET_MINUTES.map((mins) => {
                  const active = sessionDurationSeconds === mins * 60;
                  return (
                    <TouchableOpacity
                      key={mins}
                      style={[s.presetChip, active && s.presetChipActive]}
                      onPress={() => applyCustomSeconds(mins * 60, true)}
                      activeOpacity={0.78}
                    >
                      <Text
                        style={[s.presetText, active && s.presetTextActive]}
                      >
                        {mins}m
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Input Manual (Menit : Detik) */}
              <View style={s.manualBox}>
                <View style={s.manualInputs}>
                  <TextInput
                    value={minsInput}
                    onChangeText={(t) =>
                      setMinsInput(t.replace(/\D/g, "").slice(0, 2))
                    }
                    onBlur={() => applyManualInput(minsInput, secsInput)}
                    keyboardType="number-pad"
                    maxLength={2}
                    style={s.timeInput}
                    placeholder="05"
                    placeholderTextColor={C.textDim}
                    selectionColor={C.lavender}
                  />
                  <Text style={s.colonText}>:</Text>
                  <TextInput
                    value={secsInput}
                    onChangeText={(t) =>
                      setSecsInput(t.replace(/\D/g, "").slice(0, 2))
                    }
                    onBlur={() => applyManualInput(minsInput, secsInput)}
                    keyboardType="number-pad"
                    maxLength={2}
                    style={s.timeInput}
                    placeholder="00"
                    placeholderTextColor={C.textDim}
                    selectionColor={C.lavender}
                  />
                </View>

                <TouchableOpacity
                  style={s.applyBtn}
                  onPress={() => applyManualInput(minsInput, secsInput)}
                  activeOpacity={0.8}
                >
                  <Text style={s.applyBtnText}>Set Waktu</Text>
                </TouchableOpacity>
              </View>

              {submitting ? (
                <View style={s.loadingRow}>
                  <ActivityIndicator color="#C4A2FF" />
                  <Text style={s.statusText}>Memperbarui status...</Text>
                </View>
              ) : (
                <View style={s.timerActions}>
                  <TouchableOpacity
                    style={s.ghostBtn}
                    onPress={() => {
                      if (isDoneZero) {
                        applyCustomSeconds(sessionDurationSeconds, true);
                      } else {
                        setIsRunning((v) => !v);
                      }
                    }}
                  >
                    <Text style={s.ghostText}>
                      {isDoneZero ? "Restart" : isRunning ? "Pause" : "Resume"}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={s.ghostBtn} onPress={handleSkip}>
                    <Text style={s.ghostText}>Skip</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={s.primaryBtn}
                    onPress={() => void handleCompleteCurrent(true)}
                  >
                    <Text style={s.primaryText}>Done</Text>
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity
                style={s.closeLink}
                onPress={() => {
                  clearTimers();
                  onClose();
                }}
              >
                <Text style={s.closeText}>Exit Session</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* 3. Congrats Modal */}
      <Modal
        visible={stage === "congrats"}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={s.backdrop}>
          <View style={s.card}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={s.scrollContent}
            >
              <Text style={s.tag}>WELL DONE</Text>
              <Text style={s.title}>Your night is complete ✦</Text>
              <Text style={s.desc}>
                Selamat beristirahat. Progres malam ini sudah tercatat.
              </Text>
              <TouchableOpacity style={s.primaryBtnFull} onPress={onClose}>
                <Text style={s.primaryText}>Back to Home</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(8, 5, 20, 0.82)",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: C.bgMid,
    borderRadius: R.xl,
    padding: 22,
    maxHeight: "88%",
    borderWidth: 1,
    borderColor: "rgba(196, 162, 255, 0.24)",
    ...shadow.card,
  },
  scrollContent: {
    gap: 12,
  },
  tag: {
    color: C.lavender,
    fontSize: F.xxs,
    fontWeight: "800",
    letterSpacing: 1.6,
  },
  title: {
    color: C.textPrimary,
    fontSize: F.xl,
    fontWeight: "800",
    lineHeight: 28,
  },
  desc: {
    color: C.textMuted,
    fontSize: F.sm,
    lineHeight: 20,
  },
  clockBox: {
    alignItems: "center",
    paddingVertical: 18,
    borderRadius: R.lg,
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: "rgba(185, 138, 245, 0.16)",
    gap: 4,
  },
  clockText: {
    color: "#E9D5FF",
    fontSize: 44,
    fontWeight: "800",
    letterSpacing: 2,
  },
  statusText: {
    color: C.textMuted,
    fontSize: F.xs,
    fontWeight: "600",
  },
  presetRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 2,
  },
  presetChip: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 8,
    borderRadius: R.sm,
    backgroundColor: C.bgCard,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(185, 138, 245, 0.16)",
  },
  presetChipActive: {
    backgroundColor: "rgba(196, 162, 255, 0.24)",
    borderColor: "#C4A2FF",
  },
  presetText: {
    color: C.textMuted,
    fontSize: F.xs,
    fontWeight: "700",
  },
  presetTextActive: {
    color: "#E9D5FF",
  },
  manualBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: 10,
    borderRadius: R.md,
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: "rgba(185, 138, 245, 0.18)",
  },
  manualInputs: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeInput: {
    width: 56,
    paddingVertical: 8,
    borderRadius: R.sm,
    backgroundColor: C.bgMid,
    color: "#E9D5FF",
    fontSize: F.lg,
    fontWeight: "800",
    textAlign: "center",
    borderWidth: 1,
    borderColor: "rgba(196, 162, 255, 0.28)",
  },
  colonText: {
    color: C.lavender,
    fontSize: F.lg,
    fontWeight: "800",
  },
  applyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: R.sm,
    backgroundColor: "rgba(196, 162, 255, 0.22)",
    borderWidth: 1,
    borderColor: "#C4A2FF",
  },
  applyBtnText: {
    color: "#E9D5FF",
    fontSize: F.xs,
    fontWeight: "800",
  },
  row: {
    flexDirection: "row",
    gap: S.sm,
    marginTop: 4,
  },
  timerActions: {
    flexDirection: "row",
    gap: S.xs,
    marginTop: 4,
  },
  ghostBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: R.md,
    backgroundColor: C.bgCard,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(185, 138, 245, 0.2)",
  },
  ghostText: {
    color: C.textSoft,
    fontWeight: "700",
    fontSize: F.sm,
  },
  primaryBtn: {
    flex: 1.2,
    paddingVertical: 13,
    borderRadius: R.md,
    backgroundColor: "#C4A2FF",
    alignItems: "center",
  },
  primaryBtnFull: {
    paddingVertical: 14,
    borderRadius: R.md,
    backgroundColor: "#C4A2FF",
    alignItems: "center",
    marginTop: 4,
  },
  primaryText: {
    color: "#140A26",
    fontWeight: "800",
    fontSize: F.sm,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  closeLink: {
    alignItems: "center",
    paddingTop: 4,
  },
  closeText: {
    color: C.textDim,
    fontSize: F.xs,
    fontWeight: "600",
  },
});