import { AppHeader } from "@/components/nightly/ui/AppHeader";
import { AppTextField } from "@/components/nightly/ui/AppTextField";
import { GoogleButton } from "@/components/nightly/ui/GoogleButton";
import { NightBackground } from "@/components/nightly/ui/NightBackground";
import { LoginMoonIllustration } from "@/components/nightly/ui/NightlyIllustrations";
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
  mapAuthErrorMessage,
  validateLoginIdentifier,
  validateLoginPassword,
} from "@/utils/auth-validation";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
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

export default function LoginScreen() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [notice, setNotice] = useState<NoticeState>(null);
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(auth)/onboarding");
    }
  };

  const handleSignIn = async () => {
    if (submittingRef.current || loading) return;
    setNotice(null);

    const idCheck = validateLoginIdentifier(identifier);
    const pwCheck = validateLoginPassword(password);

    if (!idCheck.valid || !pwCheck.valid) {
      setFieldErrors({
        identifier: idCheck.error,
        password: pwCheck.error,
      });
      return;
    }

    setFieldErrors({});

    // Supabase Auth signInWithPassword natively supports email/phone, not username.
    // Do NOT fake username login — inform the user clearly what backend setup is needed.
    if (!idCheck.isEmail) {
      setNotice({
        type: "info",
        text: "Username sign-in is not yet enabled on the backend. Please sign in with your email address, or add a Supabase profiles table/RPC to map usernames to emails.",
      });
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: identifier.trim(),
        password,
      });
      if (error) {
        setNotice({ type: "error", text: mapAuthErrorMessage(error) });
        return;
      }
      // Root layout auth listener will switch to Home & clear auth stack.
    } catch (err) {
      setNotice({ type: "error", text: mapAuthErrorMessage(err) });
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  const handleForgotPassword = () => {
    setNotice({
      type: "info",
      text: "Password reset is not configured yet. Please enable redirect URLs & email templates in Supabase Auth to activate Forgot Password.",
    });
  };

  const handleGoogleSignIn = () => {
    setNotice({
      type: "info",
      text: "Google Sign-In is not configured yet. Enable Google OAuth Provider in Supabase Auth and register the nightly:// redirect URL to activate it.",
    });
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

            {/* Hero with floating glowing moon on top-right */}
            <View style={styles.heroRow}>
              <View style={styles.heroText}>
                <Text style={styles.title}>{AUTH_COPY.login.title}</Text>
                <Text style={styles.subtitle}>{AUTH_COPY.login.subtitle}</Text>
              </View>
              <View style={styles.moonWrap} pointerEvents="none">
                <LoginMoonIllustration size={98} />
              </View>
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
                label={AUTH_COPY.login.emailLabel}
                placeholder={AUTH_COPY.login.emailPlaceholder}
                leftIcon="mail-outline"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                value={identifier}
                onChangeText={(val) => {
                  setIdentifier(val);
                  if (fieldErrors.identifier) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      identifier: undefined,
                    }));
                  }
                }}
                error={fieldErrors.identifier}
                returnKeyType="next"
              />

              <AppTextField
                label={AUTH_COPY.login.passwordLabel}
                placeholder={AUTH_COPY.login.passwordPlaceholder}
                leftIcon="lock-closed-outline"
                isPassword
                autoCapitalize="none"
                autoComplete="password"
                textContentType="password"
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
                onSubmitEditing={() => void handleSignIn()}
              />

              <TouchableOpacity
                onPress={handleForgotPassword}
                hitSlop={8}
                style={styles.forgotWrap}
                accessibilityRole="button"
              >
                <Text style={styles.forgotText}>
                  {AUTH_COPY.login.forgotPassword}
                </Text>
              </TouchableOpacity>
            </View>

            <PrimaryButton
              title={AUTH_COPY.login.submit}
              onPress={() => void handleSignIn()}
              loading={loading}
              style={styles.submitBtn}
            />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{AUTH_COPY.login.divider}</Text>
              <View style={styles.dividerLine} />
            </View>

            <GoogleButton
              label={AUTH_COPY.login.google}
              onPress={handleGoogleSignIn}
              disabled={loading}
            />

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>{AUTH_COPY.login.noAccount} </Text>
              <TouchableOpacity
                onPress={() => router.push("/(auth)/signup")}
                hitSlop={8}
                disabled={loading}
                accessibilityRole="button"
              >
                <Text style={styles.footerLink}>
                  {AUTH_COPY.login.signUpLink}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: AUTH_SPACE.lg,
    marginBottom: AUTH_SPACE.xl,
  },
  heroText: {
    flex: 1,
    paddingRight: 8,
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
  moonWrap: {
    marginRight: -16,
    marginTop: -8,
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
  forgotWrap: {
    alignSelf: "flex-end",
    marginTop: -4,
  },
  forgotText: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 12,
    color: AUTH_COLORS.textLink,
  },
  submitBtn: {
    marginTop: AUTH_SPACE.xl,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: AUTH_SPACE.lg,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: AUTH_COLORS.dividerLine,
  },
  dividerText: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 12,
    color: AUTH_COLORS.textMuted,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: AUTH_SPACE.xl,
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
});
