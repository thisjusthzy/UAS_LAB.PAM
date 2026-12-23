// Routine Screen — Cozy Dreamscape Redesign
import { MoonSmall } from "@/components/nightly/MoonIllustration";
import {
  ArrowLeftIcon,
  CheckIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/nightly/NightlyIcons";
import {
  NightSessionModals,
  NightSessionStage,
} from "@/components/nightly/NightSessionModals";
import { NightSkyBackground } from "@/components/nightly/NightSkyBackground";
import {
  LIQUID_CONTENT_CLEARANCE,
  LIQUID_TAB_TOTAL_HEIGHT,
} from "@/components/nightly/ui/LiquidBulgeTabBar";
import { C, F, R, S, shadow } from "@/constants/nightly-theme";
import { RoutineItem, useRoutine } from "@/store/routine-store";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

// ── Edit/Add Bottom Sheet Modal ──────────────────────────────────────
interface EditModalProps {
  visible: boolean;
  initialValue?: string;
  onSave: (value: string) => void;
  onCancel: () => void;
  title: string;
}

function EditModal({
  visible,
  initialValue = "",
  onSave,
  onCancel,
  title,
}: EditModalProps) {
  const [value, setValue] = useState(initialValue);

  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue, visible]);

  const handleSave = () => {
    if (!value.trim()) {
      Alert.alert("Empty field", "Please enter an activity name.");
      return;
    }
    onSave(value.trim());
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={ms.overlay}
      >
        <TouchableOpacity
          style={ms.scrim}
          onPress={onCancel}
          activeOpacity={1}
        />
        <View style={ms.sheet}>
          <View style={ms.sheetHighlight} />
          <View style={ms.handle} />

          <View style={ms.sheetHeader}>
            <MoonSmall size={22} />
            <Text style={ms.sheetTitle}>{title}</Text>
          </View>

          <TextInput
            style={ms.input}
            value={value}
            onChangeText={setValue}
            placeholder="Activity name..."
            placeholderTextColor={C.textDim}
            autoFocus
            maxLength={80}
            returnKeyType="done"
            onSubmitEditing={handleSave}
            selectionColor={C.lavender}
          />

          <View style={ms.actions}>
            <TouchableOpacity
              style={ms.cancelBtn}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <Text style={ms.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={ms.saveWrap}
              onPress={handleSave}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={["#C4A2FF", "#9B6BE8", "#7C3FD6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={ms.saveBtn}
              >
                <Text style={ms.saveText}>Save</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Routine Card ──────────────────────────────────────────────────────
function RoutineCard({
  item,
  onStartTimer,
}: {
  item: RoutineItem;
  onStartTimer: (itemId: string) => void;
}) {
  const { toggleItem, editItem, deleteItem } = useRoutine();
  const [editModal, setEditModal] = useState(false);

  const handleDelete = () => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(`Hapus aktivitas "${item.title}"?`);
      if (confirmed) deleteItem(item.id);
    } else {
      Alert.alert(
        "Remove Activity",
        `Remove "${item.title}" from your routine?`,
        [
          { text: "Keep it", style: "cancel" },
          {
            text: "Remove",
            style: "destructive",
            onPress: () => deleteItem(item.id),
          },
        ],
      );
    }
  };

  return (
    <>
      <View style={[cs.card, item.completed && cs.cardDone]}>
        <View style={cs.cardHighlight} />

        {/* Completion toggle */}
        <TouchableOpacity
          style={[cs.check, item.completed && cs.checkDone]}
          onPress={() => toggleItem(item.id)}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {item.completed && (
            <CheckIcon size={13} color="#fff" strokeWidth={2.8} />
          )}
        </TouchableOpacity>

        {/* Title */}
        <Text
          style={[cs.title, item.completed && cs.titleDone]}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        {/* Actions */}
        <View style={cs.actions}>
          {!item.completed && (
            <TouchableOpacity
              style={cs.playBtn}
              onPress={() => onStartTimer(item.id)}
              activeOpacity={0.78}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel={`Start timer for ${item.title}`}
            >
              <Text style={cs.playIcon}>▶</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={cs.actionBtn}
            onPress={() => setEditModal(true)}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <EditIcon size={16} color={C.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={cs.actionBtn}
            onPress={handleDelete}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <TrashIcon size={16} color={C.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <EditModal
        visible={editModal}
        initialValue={item.title}
        title="Edit Activity"
        onSave={(v) => {
          editItem(item.id, v);
          setEditModal(false);
        }}
        onCancel={() => setEditModal(false)}
      />
    </>
  );
}

// ── Routine Screen ────────────────────────────────────────────────────
export default function RoutineScreen() {
  const insets = useSafeAreaInsets();
  const { items, addItem, toggleItem, resetDaily } = useRoutine();
  const [addModal, setAddModal] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [sessionStage, setSessionStage] = useState<NightSessionStage>(null);
  const [sessionStartItemId, setSessionStartItemId] = useState<string | null>(
    null,
  );

  const completed = items.filter((i) => i.completed).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const getMotivation = () => {
    if (total === 0) return "Add your first activity below!";
    if (pct === 100) return "You've completed everything. Amazing!";
    if (pct >= 60) return "You're doing great! Keep going.";
    if (pct >= 30) return "Good progress! One step at a time.";
    return "Let's start your night routine!";
  };

  const runResetDaily = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      setSessionStage(null);
      setSessionStartItemId(null);
      await resetDaily();
    } finally {
      setResetting(false);
    }
  };

  const handleResetDaily = () => {
    if (completed === 0 || resetting) return;

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Reset semua aktivitas yang sudah selesai agar mulai dari awal?",
      );
      if (confirmed) {
        void runResetDaily();
      }
      return;
    }

    Alert.alert(
      "Reset Aktivitas",
      "Semua aktivitas yang sudah selesai akan diulang dari awal.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => void runResetDaily(),
        },
      ],
    );
  };

  return (
    <NightSkyBackground>
      <SafeAreaView style={s.safe} edges={["top"]}>
        {/* ── Header ── */}
        <View style={s.header}>
          <TouchableOpacity
            style={s.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ArrowLeftIcon size={19} color={C.textSoft} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Night Routine</Text>
          {completed > 0 ? (
            <TouchableOpacity
              style={s.resetBtn}
              onPress={handleResetDaily}
              disabled={resetting}
              activeOpacity={0.75}
              accessibilityLabel="Reset completed routines"
            >
              <Text style={s.resetBtnText}>{resetting ? "..." : "Reset"}</Text>
            </TouchableOpacity>
          ) : (
            <View style={s.backBtn} />
          )}
        </View>

        {/* ── Motivation Banner ── */}
        <View style={s.banner}>
          <View style={s.bannerHighlight} />
          <MoonSmall size={30} />
          <View style={{ flex: 1 }}>
            <Text style={s.bannerTitle}>
              {completed > 0 ? "You're doing great!" : "Let's get started!"}
            </Text>
            <Text style={s.bannerSub}>{getMotivation()}</Text>
          </View>
          <View style={s.pctBadge}>
            <Text style={s.pctBadgeText}>{pct}%</Text>
          </View>
        </View>

        {/* ── Progress bar ── */}
        <View style={s.progressWrap}>
          <View style={s.progressTrack}>
            <LinearGradient
              colors={["#EEE4FF", "#B98AF5", "#8B5CF6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[s.progressFill, { width: `${pct}%` as any }]}
            />
          </View>
          <Text style={s.progressLabel}>
            {completed}/{total}
          </Text>
        </View>

        {/* ── List ── */}
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <RoutineCard
              item={item}
              onStartTimer={(itemId) => {
                setSessionStartItemId(itemId);
                setSessionStage("timer");
              }}
            />
          )}
          contentContainerStyle={[
            s.list,
            { paddingBottom: insets.bottom + LIQUID_CONTENT_CLEARANCE + 68 },
          ]}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: S.sm }} />}
          ListEmptyComponent={
            <View style={s.emptyState}>
              <MoonSmall size={52} />
              <Text style={s.emptyTitle}>Your routine is empty</Text>
              <Text style={s.emptySub}>
                Tap the{" "}
                <Text style={{ color: C.lavender, fontWeight: "700" }}>+</Text>{" "}
                button to add your first activity.
              </Text>
            </View>
          }
        />

        {/* ── Floating Add Button ── */}
        <TouchableOpacity
          onPress={() => setAddModal(true)}
          activeOpacity={0.88}
          style={[
            s.fabWrap,
            { bottom: insets.bottom + LIQUID_TAB_TOTAL_HEIGHT + 8 },
          ]}
        >
          <LinearGradient
            colors={["#C4A2FF", "#9B6BE8", "#7C3FD6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.fab}
          >
            <View style={s.fabHighlight} />
            <PlusIcon size={22} color="#fff" strokeWidth={2.2} />
          </LinearGradient>
          <View style={s.fabGlow} />
        </TouchableOpacity>

        {/* Add Modal */}
        <EditModal
          visible={addModal}
          title="New Activity"
          onSave={(v) => {
            addItem(v);
            setAddModal(false);
          }}
          onCancel={() => setAddModal(false)}
        />

        {/* Timer / Night Session Modals */}
        <NightSessionModals
          stage={sessionStage}
          items={items}
          startItemId={sessionStartItemId}
          defaultMinutes={5}
          autoAdvanceOnZero
          onClose={() => {
            setSessionStage(null);
            setSessionStartItemId(null);
          }}
          onStartTimer={() => setSessionStage("timer")}
          onCompleteItem={async (id) => {
            await toggleItem(id);
          }}
          onFinishSession={() => {
            setSessionStartItemId(null);
            setSessionStage("congrats");
          }}
        />
      </SafeAreaView>
    </NightSkyBackground>
  );
}

// ── Styles ────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: S.base,
    paddingVertical: S.md,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: R.full,
    backgroundColor: C.bgCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.18)",
    ...shadow.cardSm,
  },
  resetBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: R.full,
    backgroundColor: "rgba(185,138,245,0.14)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(196,162,255,0.28)",
  },
  resetBtnText: {
    color: C.lavenderSoft,
    fontSize: F.xs,
    fontWeight: "700",
  },
  headerTitle: {
    color: C.textPrimary,
    fontSize: F.md,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: S.md,
    marginHorizontal: S.base,
    marginBottom: S.md,
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.18)",
    borderRadius: R.lg,
    padding: S.base,
    overflow: "hidden",
    ...shadow.cardSm,
  },
  bannerHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  bannerTitle: {
    color: C.textPrimary,
    fontSize: F.base,
    fontWeight: "700",
    marginBottom: 2,
  },
  bannerSub: {
    color: C.textMuted,
    fontSize: F.xs,
    lineHeight: 17,
  },
  pctBadge: {
    backgroundColor: "rgba(185,138,245,0.16)",
    borderRadius: R.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 46,
    alignItems: "center",
  },
  pctBadgeText: {
    color: C.lavenderSoft,
    fontSize: F.sm,
    fontWeight: "800",
  },

  progressWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: S.md,
    marginHorizontal: S.base,
    marginBottom: S.base,
  },
  progressTrack: {
    flex: 1,
    height: 5,
    backgroundColor: "rgba(185,138,245,0.12)",
    borderRadius: R.full,
    overflow: "hidden",
  },
  progressFill: {
    height: 5,
    borderRadius: R.full,
  },
  progressLabel: {
    color: C.textMuted,
    fontSize: F.xs,
    fontWeight: "700",
    minWidth: 36,
    textAlign: "right",
  },

  list: {
    paddingHorizontal: S.base,
    paddingTop: 2,
    paddingBottom: 130,
  },

  emptyState: {
    alignItems: "center",
    paddingTop: 72,
    gap: S.md,
    paddingHorizontal: S.xxxl,
  },
  emptyTitle: {
    color: C.textPrimary,
    fontSize: F.md,
    fontWeight: "700",
    marginTop: S.md,
  },
  emptySub: {
    color: C.textMuted,
    fontSize: F.base,
    textAlign: "center",
    lineHeight: 22,
  },

  fabWrap: {
    position: "absolute",
    bottom: 100,
    right: S.lg,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: R.full,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  fabHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  fabGlow: {
    position: "absolute",
    bottom: -4,
    left: 6,
    right: 6,
    height: 20,
    borderRadius: R.full,
    shadowColor: "#9B6BE8",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 14,
    elevation: 0,
  },
});

// Card styles
const cs = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.bgCard,
    borderRadius: R.lg,
    paddingHorizontal: S.base,
    paddingVertical: 14,
    gap: S.md,
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.12)",
    overflow: "hidden",
    ...shadow.cardSm,
  },
  cardDone: {
    backgroundColor: "rgba(140,100,220,0.12)",
    borderColor: "rgba(185,138,245,0.22)",
  },
  cardHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: R.full,
    borderWidth: 1.5,
    borderColor: C.textDim,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  checkDone: {
    backgroundColor: C.lavender,
    borderColor: C.lavender,
  },
  title: {
    flex: 1,
    color: C.textPrimary,
    fontSize: F.base,
    fontWeight: "500",
    lineHeight: 22,
  },
  titleDone: {
    color: C.textMuted,
    textDecorationLine: "line-through",
  },
  actions: { flexDirection: "row", alignItems: "center", gap: S.xs },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: R.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(196,162,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(196,162,255,0.32)",
  },
  playIcon: {
    color: "#E9D5FF",
    fontSize: 11,
    marginLeft: 2,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: R.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(185,138,245,0.06)",
  },
});

// Modal styles
const ms = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(8,5,20,0.75)",
  },
  sheet: {
    backgroundColor: C.bgMid,
    borderTopLeftRadius: R.xxl,
    borderTopRightRadius: R.xxl,
    padding: S.xl,
    paddingTop: S.base,
    borderTopWidth: 1,
    borderColor: "rgba(185,138,245,0.22)",
    overflow: "hidden",
  },
  sheetHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(185,138,245,0.25)",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: R.full,
    backgroundColor: "rgba(185,138,245,0.30)",
    alignSelf: "center",
    marginBottom: S.lg,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: S.sm,
    marginBottom: S.base,
  },
  sheetTitle: {
    color: C.textPrimary,
    fontSize: F.md,
    fontWeight: "800",
  },
  input: {
    backgroundColor: C.bgCard,
    borderRadius: R.md,
    paddingHorizontal: S.base,
    paddingVertical: 14,
    color: C.textPrimary,
    fontSize: F.base,
    fontWeight: "500",
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.22)",
    marginBottom: S.base,
  },
  actions: { flexDirection: "row", gap: S.md },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: R.md,
    backgroundColor: C.bgCard,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(185,138,245,0.14)",
  },
  cancelText: { color: C.textMuted, fontSize: F.base, fontWeight: "600" },
  saveWrap: { flex: 1, borderRadius: R.md, overflow: "hidden" },
  saveBtn: {
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: R.md,
  },
  saveText: { color: "#fff", fontSize: F.base, fontWeight: "800" },
});