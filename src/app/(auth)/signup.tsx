import { AppHeader } from "@/components/nightly/ui/AppHeader";
import { AppTextField } from "@/components/nightly/ui/AppTextField";
import { NightBackground } from "@/components/nightly/ui/NightBackground";
import { PrimaryButton } from "@/components/nightly/ui/PrimaryButton";
import {
  AUTH_COLORS,
  AUTH_COPY,
  AUTH_FONTS,
  AUTH_RADIUS,
  AUTH_SPACE,
} from "@/constants/onboarding-auth-theme";
import { supabase } from "@/supabase";
import {
  createDefaultBedtimeDate,
  formatBedtimeDisplay,
  formatTimeHHMM,
  mapAuthErrorMessage,
  validateSignUpFields,
} from "@/utils/auth-validation";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type NoticeState = {
  type: "error" | "info";
  text: string;
} | null;

export default function SignUpScreen() {
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bedtime, setBedtime] = useState<Date>(() =>
    createDefaultBedtimeDate(),
  );
  const [showPicker, setShowPicker] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    nickname?: string;
    email?: string;
    password?: string;
  }>({});
  const [notice, setNotice] = useState<NoticeState>(null);
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(auth)/login");
    }
  };

  const handleTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }
    if (event.type === "set" && selected) {
      setBedtime(selected);
    }
  };

  const handleSignUp = async () => {
    if (submittingRef.current || loading) return;
    setNotice(null);

    const check = validateSignUpFields({ nickname, email, password });
    if (!check.valid) {
      setFieldErrors({
        nickname: check.nickname,
        email: check.email,
        password: check.password,
      });
      return;
    }

    setFieldErrors({});
    submittingRef.current = true;
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            nickname: nickname.trim(),
            target_bedtime: formatTimeHHMM(bedtime),
            sleep_goal_hours: 8,
          },
        },
      });

      if (error) {
        setNotice({ type: "error", text: mapAuthErrorMessage(error) });
        return;
      }

      // If email confirmation is enabled on Supabase, session will be null until confirmed.
      if (!data.session) {
        setNotice({
          type: "info",
          text: "Account created! Please check your email inbox to confirm your account before signing in.",
        });
      }
      // Otherwise, RootLayout auth listener transitions straight to Home & clears auth stack.
    } catch (err) {
      setNotice({ type: "error", text: mapAuthErrorMessage(err) });
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <NightBackground starDensity="subtle">
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <AppHeader align="center" showBack onBack={handleBack} />

            <View style={styles.heroBlock}>
              <Text style={styles.title}>{AUTH_COPY.signup.title}</Text>
              <Text style={styles.subtitle}>{AUTH_COPY.signup.subtitle}</Text>
            </View>

            {notice ? (
              <View
                style={[
                  styles.noticeBox,
                  notice.type === "error" ? styles.errorBox : styles.infoBox,
                ]}
              >
                <Text
                  style={[
                    styles.noticeText,
                    notice.type === "error"
                      ? styles.errorText
                      : styles.infoText,
                  ]}
                >
                  {notice.text}
                </Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <AppTextField
                label={AUTH_COPY.signup.nicknameLabel}
                placeholder={AUTH_COPY.signup.nicknamePlaceholder}
                autoCapitalize="words"
                autoComplete="name"
                value={nickname}
                onChangeText={(val) => {
                  setNickname(val);
                  if (fieldErrors.nickname) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      nickname: undefined,
                    }));
                  }
                }}
                error={fieldErrors.nickname}
                returnKeyType="next"
              />

              <AppTextField
                label={AUTH_COPY.signup.emailLabel}
                placeholder={AUTH_COPY.signup.emailPlaceholder}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                error={fieldErrors.email}
                returnKeyType="next"
              />

              <AppTextField
                label={AUTH_COPY.signup.passwordLabel}
                placeholder={AUTH_COPY.signup.passwordPlaceholder}
                isPassword
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: undefined,
                    }));
                  }
                }}
                error={fieldErrors.password}
                returnKeyType="done"
              />

              {/* Target Bedtime picker field */}
              <View>
                <Text style={styles.fieldLabel}>
                  {AUTH_COPY.signup.bedtimeLabel}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setShowPicker(true)}
                  style={styles.bedtimeField}
                  accessibilityRole="button"
                  accessibilityLabel="Select target bedtime"
                >
                  <Text style={styles.bedtimeValue}>
                    {formatBedtimeDisplay(bedtime)}
                  </Text>
                  <View style={styles.goalRow}>
                    <Text style={styles.goalText}>
                      {AUTH_COPY.signup.sleepGoal}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={14}
                      color={AUTH_COLORS.textBody}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            <PrimaryButton
              title={AUTH_COPY.signup.submit}
              onPress={() => void handleSignUp()}
              loading={loading}
              style={styles.submitBtn}
            />

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>
                {AUTH_COPY.signup.hasAccount}{" "}
              </Text>
              <TouchableOpacity
                onPress={() => router.replace("/(auth)/login")}
                hitSlop={8}
                disabled={loading}
                accessibilityRole="button"
              >
                <Text style={styles.footerLink}>
                  {AUTH_COPY.signup.signInLink}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Native Android time picker */}
        {showPicker && Platform.OS === "android" ? (
          <DateTimePicker
            value={bedtime}
            mode="time"
            is24Hour
            display="default"
            onChange={handleTimeChange}
          />
        ) : null}

        {/* iOS spinner modal */}
        {Platform.OS === "ios" ? (
          <Modal
            transparent
            animationType="fade"
            visible={showPicker}
            onRequestClose={() => setShowPicker(false)}
          >
            <View style={styles.modalBackdrop}>
              <View style={styles.modalSheet}>
                <Text style={styles.modalTitle}>
                  {AUTH_COPY.signup.bedtimeLabel}
                </Text>
                <DateTimePicker
                  value={bedtime}
                  mode="time"
                  is24Hour
                  display="spinner"
                  themeVariant="dark"
                  onChange={handleTimeChange}
                />
                <PrimaryButton
                  title="Done"
                  onPress={() => setShowPicker(false)}
                  style={styles.modalBtn}
                />
              </View>
            </View>
          </Modal>
        ) : null}
      </SafeAreaView>
    </NightBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: AUTH_SPACE.xl,
    paddingTop: AUTH_SPACE.sm,
    paddingBottom: 96,
  },
  heroBlock: {
    marginTop: AUTH_SPACE.lg,
    marginBottom: AUTH_SPACE.xl,
  },
  title: {
    fontFamily: AUTH_FONTS.extraBold,
    fontSize: 27,
    color: AUTH_COLORS.textTitle,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 13.5,
    lineHeight: 19,
    color: AUTH_COLORS.textBody,
    marginTop: 6,
  },
  noticeBox: {
    borderWidth: 1,
    borderRadius: AUTH_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: AUTH_SPACE.base,
  },
  errorBox: {
    backgroundColor: AUTH_COLORS.errorBg,
    borderColor: AUTH_COLORS.errorBorder,
  },
  infoBox: {
    backgroundColor: AUTH_COLORS.infoBg,
    borderColor: AUTH_COLORS.infoBorder,
  },
  noticeText: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  errorText: {
    color: AUTH_COLORS.errorText,
  },
  infoText: {
    color: AUTH_COLORS.infoText,
  },
  form: {
    gap: AUTH_SPACE.base,
  },
  fieldLabel: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 12,
    color: AUTH_COLORS.label,
    marginBottom: 7,
    letterSpacing: 0.2,
  },
  bedtimeField: {
    height: 50,
    borderRadius: AUTH_RADIUS.md,
    borderWidth: 1,
    borderColor: AUTH_COLORS.inputBorder,
    backgroundColor: AUTH_COLORS.inputBg,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bedtimeValue: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 14,
    color: AUTH_COLORS.inputText,
    letterSpacing: 0.3,
  },
  goalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  goalText: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 12,
    color: AUTH_COLORS.textBody,
  },
  submitBtn: {
    marginTop: AUTH_SPACE.xl,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: AUTH_SPACE.lg,
  },
  footerText: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 13,
    color: AUTH_COLORS.textBody,
  },
  footerLink: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 13,
    color: AUTH_COLORS.textLink,
  },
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
  modalBtn: {
    marginTop: 4,
  },
});
