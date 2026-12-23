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
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PRESET_TIMES = [
  { label: "09:00 PM", hhmm: "21:00" },
  { label: "09:30 PM", hhmm: "21:30" },
  { label: "10:00 PM", hhmm: "22:00" },
  { label: "10:30 PM", hhmm: "22:30" },
  { label: "11:00 PM", hhmm: "23:00" },
];

export default function RemindersScreen() {
  const { reminderEnabled, reminderTime, updateReminder } = useUserProfile();
  const [enabled, setEnabled] = useState(reminderEnabled);
  const [selectedTime, setSelectedTime] = useState<Date>(() =>
    dateFromHHMM(reminderTime),
  );
  const [showPicker, setShowPicker] = useState(false);
  const [webTimeInput, setWebTimeInput] = useState(reminderTime);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    setEnabled(reminderEnabled);
    setSelectedTime(dateFromHHMM(reminderTime));
    setWebTimeInput(reminderTime);
  }, [reminderEnabled, reminderTime]);

  const hhmm = formatTimeHHMM(selectedTime);

  const handleTimeChange = (event: DateTimePickerEvent, picked?: Date) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }
    if (event.type === "set" && picked) {
      setSelectedTime(picked);
      setWebTimeInput(formatTimeHHMM(picked));
      setSuccessMsg("");
    }
  };

  const applyManualHHMM = (raw: string) => {
    const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) {
      setErrorMsg("Format waktu harus HH:MM (contoh: 22:00).");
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
    setSuccessMsg("");
    setSelectedTime(dateFromHHMM(normalized));
    setWebTimeInput(normalized);
    setShowPicker(false);
  };

  const handleSave = async () => {
    if (saving) return;
    setErrorMsg("");
    setSuccessMsg("");
    setSaving(true);
    try {
      const res = await updateReminder({
        enabled,
        time: hhmm,
      });
      if (!res.ok) {
        setErrorMsg(res.error || "Could not update bedtime reminder.");
        return;
      }
      setSuccessMsg(
        enabled
          ? `Daily reminder scheduled for ${formatHHMMTo12hDisplay(hhmm)}.`
          : "Bedtime reminder turned off.",
      );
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
          <Text style={styles.headerTitle}>Reminders</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.lead}>
            Get a gentle daily notification when it&apos;s time to start your
            wind-down routine.
          </Text>

          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          {successMsg ? (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>{successMsg}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <View style={[styles.row, styles.rowBorder]}>
              <View style={styles.rowLeft}>
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={AUTH_COLORS.textLink}
                />
                <View>
                  <Text style={styles.rowTitle}>Daily Reminder</Text>
                  <Text style={styles.rowSub}>
                    {enabled ? "Active every night" : "Currently turned off"}
                  </Text>
                </View>
              </View>
              <Switch
                value={enabled}
                onValueChange={(val) => {
                  setEnabled(val);
                  setSuccessMsg("");
                  setErrorMsg("");
                }}
                trackColor={{
                  false: "rgba(182, 150, 255, 0.2)",
                  true: "#B28CFF",
                }}
                thumbColor={enabled ? "#FFFFFF" : "#CBBCE6"}
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.78}
              disabled={!enabled}
              onPress={() => {
                setWebTimeInput(hhmm);
                setShowPicker(true);
              }}
              style={[styles.row, !enabled && styles.rowDim]}
              accessibilityRole="button"
              accessibilityLabel="Select reminder time"
            >
              <View style={styles.rowLeft}>
                <Ionicons
                  name="alarm-outline"
                  size={20}
                  color={AUTH_COLORS.textLink}
                />
                <View>
                  <Text style={styles.rowTitle}>Reminder Time</Text>
                  <Text style={styles.rowSub}>
                    {enabled ? "Tap to change time" : "Enable reminder first"}
                  </Text>
                </View>
              </View>
              <View style={styles.timeBadge}>
                <Text style={styles.timeBadgeText}>
                  {formatHHMMTo12hDisplay(hhmm)}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.noteRow}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={AUTH_COLORS.textMuted}
            />
            <Text style={styles.noteText}>
              Notifications are scheduled locally on your device and persist
              after restarting your phone on Android.
            </Text>
          </View>

          <PrimaryButton
            title="Save Reminder"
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
                <Text style={styles.modalTitle}>Reminder Time</Text>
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
                <Text style={styles.modalTitle}>Reminder Time (24h)</Text>
                <View style={styles.presetGrid}>
                  {PRESET_TIMES.map((preset) => (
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
                  placeholder="22:00"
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
    lineHeight: 17,
    color: AUTH_COLORS.errorText,
  },
  infoBox: {
    backgroundColor: AUTH_COLORS.infoBg,
    borderWidth: 1,
    borderColor: AUTH_COLORS.infoBorder,
    borderRadius: AUTH_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: AUTH_SPACE.base,
  },
  infoText: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    color: AUTH_COLORS.infoText,
  },
  card: {
    backgroundColor: "rgba(38, 25, 68, 0.78)",
    borderRadius: AUTH_RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.2)",
    overflow: "hidden",
  },
  row: {
    minHeight: 72,
    paddingHorizontal: AUTH_SPACE.base,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(212, 184, 255, 0.12)",
  },
  rowDim: { opacity: 0.65 },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowTitle: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 14.5,
    color: AUTH_COLORS.label,
  },
  rowSub: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 12,
    color: AUTH_COLORS.textMuted,
    marginTop: 2,
  },
  timeBadge: {
    backgroundColor: "rgba(212, 184, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.28)",
    borderRadius: AUTH_RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  timeBadgeText: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 13.5,
    color: AUTH_COLORS.textTitle,
  },
  noteRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: AUTH_SPACE.base,
    paddingHorizontal: 4,
    alignItems: "flex-start",
  },
  noteText: {
    flex: 1,
    fontFamily: AUTH_FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: AUTH_COLORS.textMuted,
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