import { NightBackground } from "@/components/nightly/ui/NightBackground";
import { PrimaryButton } from "@/components/nightly/ui/PrimaryButton";
import {
  AUTH_COLORS,
  AUTH_FONTS,
  AUTH_RADIUS,
  AUTH_SPACE,
} from "@/constants/onboarding-auth-theme";
import { useUserProfile } from "@/store/profile-store";
import {
  computeWakeTimeDisplay,
  dateFromHHMM,
  formatHHMMTo12hDisplay,
  formatTimeHHMM,
} from "@/utils/auth-validation";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PRESET_BEDTIMES = [
  { label: "09:30 PM", hhmm: "21:30" },
  { label: "10:00 PM", hhmm: "22:00" },
  { label: "10:30 PM", hhmm: "22:30" },
  { label: "11:00 PM", hhmm: "23:00" },
  { label: "11:30 PM", hhmm: "23:30" },
];

export default function BedtimeGoalScreen() {
  const { bedtime, updateBedtime } = useUserProfile();
  const [selectedTime, setSelectedTime] = useState<Date>(() =>
    dateFromHHMM(bedtime),
  );
  const [showPicker, setShowPicker] = useState(false);
  const [webTimeInput, setWebTimeInput] = useState(bedtime);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setSelectedTime(dateFromHHMM(bedtime));
    setWebTimeInput(bedtime);
  }, [bedtime]);

  const hhmm = formatTimeHHMM(selectedTime);
  const displayBedtime = formatHHMMTo12hDisplay(hhmm);
  const wakeTime = computeWakeTimeDisplay(hhmm, 8);

  const handleTimeChange = (event: DateTimePickerEvent, picked?: Date) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }
    if (event.type === "set" && picked) {
      setSelectedTime(picked);
      setWebTimeInput(formatTimeHHMM(picked));
      setErrorMsg("");
    }
  };

  const applyManualHHMM = (raw: string) => {
    const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) {
      setErrorMsg("Format waktu harus HH:MM (contoh: 22:30).");
      return;
    }
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      setErrorMsg("Jam harus 00–23 dan menit 00–59.");
      return;
    }
    const normalized = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    setErrorMsg("");
    setSelectedTime(dateFromHHMM(normalized));
    setWebTimeInput(normalized);
    setShowPicker(false);
  };

  const handleSave = async () => {
    if (saving) return;
    setErrorMsg("");
    setSaving(true);
    try {
      const res = await updateBedtime(hhmm);
      if (!res.ok) {
        setErrorMsg(res.error || "Could not save bedtime goal.");
        return;
      }
      router.navigate("/profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <NightBackground starDensity="subtle">
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.navigate("/profile")}
            hitSlop={12}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Back to Profile"
          >
            <Ionicons name="chevron-back" size={24} color={AUTH_COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Bedtime Goal</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.lead}>
            Set your target bedtime so NIGHTLY can help you wind down on time
            and aim for 8 restful hours of sleep.
          </Text>

          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => {
              setWebTimeInput(hhmm);
              setShowPicker(true);
            }}
            style={styles.timeCard}
            accessibilityRole="button"
            accessibilityLabel="Change bedtime goal"
          >
            <Ionicons
              name="moon-outline"
              size={28}
              color={AUTH_COLORS.textLink}
            />
            <Text style={styles.bigTime}>{displayBedtime}</Text>
            <Text style={styles.tapHint}>Tap to pick time</Text>
          </TouchableOpacity>

          <View style={styles.goalCard}>
            <View style={styles.goalRow}>
              <Ionicons
                name="sunny-outline"
                size={19}
                color={AUTH_COLORS.textLink}
              />
              <Text style={styles.goalLabel}>8h sleep goal wake-up</Text>
            </View>
            <Text style={styles.goalTime}>{wakeTime}</Text>
          </View>

          <PrimaryButton
            title="Save Bedtime Goal"
            onPress={() => void handleSave()}
            loading={saving}
            style={styles.saveBtn}
          />
        </ScrollView>

        {showPicker && Platform.OS === "android" ? (
          <DateTimePicker
            value={selectedTime}
            mode="time"
            is24Hour
            display="default"
            onChange={handleTimeChange}
          />
        ) : null}

        {Platform.OS === "ios" ? (
          <Modal
            transparent
            animationType="fade"
            visible={showPicker}
            onRequestClose={() => setShowPicker(false)}
          >
            <View style={styles.modalBackdrop}>
              <View style={styles.modalSheet}>
                <Text style={styles.modalTitle}>Select Bedtime</Text>
                <DateTimePicker
                  value={selectedTime}
                  mode="time"
                  is24Hour
                  display="spinner"
                  themeVariant="dark"
                  onChange={handleTimeChange}
                />
                <PrimaryButton
                  title="Done"
                  onPress={() => setShowPicker(false)}
                />
              </View>
            </View>
          </Modal>
        ) : null}

        {Platform.OS === "web" ? (
          <Modal
            transparent
            animationType="fade"
            visible={showPicker}
            onRequestClose={() => setShowPicker(false)}
          >
            <View style={styles.modalBackdrop}>
              <View style={styles.modalSheet}>
                <Text style={styles.modalTitle}>Select Bedtime (24h)</Text>
                <View style={styles.presetGrid}>
                  {PRESET_BEDTIMES.map((preset) => (
                    <TouchableOpacity
                      key={preset.hhmm}
                      style={styles.presetBtn}
                      onPress={() => applyManualHHMM(preset.hhmm)}
                    >
                      <Text style={styles.presetBtnText}>{preset.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  value={webTimeInput}
                  onChangeText={setWebTimeInput}
                  placeholder="22:30"
                  placeholderTextColor={AUTH_COLORS.textMuted}
                  style={styles.webInput}
                />
                <View style={styles.webActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => setShowPicker(false)}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.applyBtn}
                    onPress={() => applyManualHHMM(webTimeInput)}
                  >
                    <Text style={styles.applyText}>Apply</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        ) : null}
      </SafeAreaView>
    </NightBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    height: 48,
    paddingHorizontal: AUTH_SPACE.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 18,
    color: AUTH_COLORS.textTitle,
  },
  headerSpacer: { width: 40 },
  scroll: {
    paddingHorizontal: AUTH_SPACE.lg,
    paddingTop: AUTH_SPACE.lg,
    paddingBottom: 96,
  },
  lead: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: AUTH_COLORS.textBody,
    marginBottom: AUTH_SPACE.xl,
  },
  errorBox: {
    backgroundColor: AUTH_COLORS.errorBg,
    borderWidth: 1,
    borderColor: AUTH_COLORS.errorBorder,
    borderRadius: AUTH_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: AUTH_SPACE.base,
  },
  errorText: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 12,
    color: AUTH_COLORS.errorText,
  },
  timeCard: {
    backgroundColor: "rgba(38, 25, 68, 0.82)",
    borderRadius: AUTH_RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.25)",
    paddingVertical: 28,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  bigTime: {
    fontFamily: AUTH_FONTS.extraBold,
    fontSize: 38,
    color: AUTH_COLORS.textTitle,
    letterSpacing: -0.6,
  },
  tapHint: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 12.5,
    color: AUTH_COLORS.textLink,
  },
  goalCard: {
    marginTop: AUTH_SPACE.base,
    backgroundColor: "rgba(38, 25, 68, 0.68)",
    borderRadius: AUTH_RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.16)",
    paddingHorizontal: AUTH_SPACE.base,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  goalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  goalLabel: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 13.5,
    color: AUTH_COLORS.textBody,
  },
  goalTime: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 14.5,
    color: AUTH_COLORS.textTitle,
  },
  saveBtn: { marginTop: AUTH_SPACE.xxl },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(8, 5, 18, 0.72)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalSheet: {
    backgroundColor: "#241645",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AUTH_COLORS.inputBorder,
    padding: 20,
    gap: 12,
  },
  modalTitle: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 16,
    color: AUTH_COLORS.white,
    textAlign: "center",
  },
  presetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  presetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: AUTH_RADIUS.sm,
    backgroundColor: "rgba(212, 184, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.28)",
  },
  presetBtnText: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 12.5,
    color: AUTH_COLORS.textTitle,
  },
  webInput: {
    backgroundColor: "rgba(18, 11, 36, 0.85)",
    borderWidth: 1,
    borderColor: AUTH_COLORS.inputBorder,
    borderRadius: AUTH_RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: AUTH_COLORS.white,
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 15,
    textAlign: "center",
  },
  webActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: AUTH_RADIUS.md,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  cancelText: {
    color: AUTH_COLORS.textMuted,
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 13.5,
  },
  applyBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: AUTH_RADIUS.md,
    alignItems: "center",
    backgroundColor: "#B28CFF",
  },
  applyText: {
    color: "#150A28",
    fontFamily: AUTH_FONTS.bold,
    fontSize: 13.5,
  },
});