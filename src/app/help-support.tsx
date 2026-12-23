import { NightBackground } from "@/components/nightly/ui/NightBackground";
import { PrimaryButton } from "@/components/nightly/ui/PrimaryButton";
import {
  AUTH_COLORS,
  AUTH_FONTS,
  AUTH_RADIUS,
  AUTH_SPACE,
} from "@/constants/onboarding-auth-theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SUPPORT_EMAIL = "nightly.support@gmail.com";

const FAQS = [
  {
    q: "How do I change my nickname or profile photo?",
    a: "Go to Profile → Edit Profile. Your nickname updates immediately across Home and Profile and saves to your account.",
  },
  {
    q: "Why didn't my bedtime reminder trigger?",
    a: "Make sure notifications are allowed for NIGHTLY in your Android/iOS Settings, and verify the Daily Reminder toggle is switched on and saved.",
  },
  {
    q: "How is my Tonight's Activity progress calculated?",
    a: "It reflects the exact same tasks checked off in the Routine tab. Whenever you complete a task, Home, Routine, and Profile update together.",
  },
  {
    q: "Will my routines stay safe when I log out?",
    a: "Yes. Your routine items, nickname, and target bedtime are tied to your account so switching accounts won't mix up your data.",
  },
] as const;

export default function HelpSupportScreen() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const handleEmailSupport = async () => {
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      "NIGHTLY App Support",
    )}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          "No Email App Found",
          `Please email us directly at ${SUPPORT_EMAIL}.`,
        );
      }
    } catch {
      Alert.alert(
        "Unable to Open Email",
        `Please email us directly at ${SUPPORT_EMAIL}.`,
      );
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
          <Text style={styles.headerTitle}>Help & Support</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

          <View style={styles.faqList}>
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <TouchableOpacity
                  key={item.q}
                  activeOpacity={0.82}
                  onPress={() => setOpenIdx(isOpen ? null : idx)}
                  style={styles.faqCard}
                >
                  <View style={styles.faqHeader}>
                    <Text style={styles.faqQuestion}>{item.q}</Text>
                    <Ionicons
                      name={isOpen ? "chevron-up" : "chevron-down"}
                      size={18}
                      color={AUTH_COLORS.textLink}
                    />
                  </View>
                  {isOpen ? (
                    <Text style={styles.faqAnswer}>{item.a}</Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.contactCard}>
            <Ionicons
              name="mail-outline"
              size={26}
              color={AUTH_COLORS.textLink}
            />
            <Text style={styles.contactTitle}>Still need help?</Text>
            <Text style={styles.contactSub}>
              Reach out to our team at {SUPPORT_EMAIL} and we&apos;ll get back
              to you as soon as possible.
            </Text>
            <PrimaryButton
              title="Email Support"
              onPress={() => void handleEmailSupport()}
              style={styles.emailBtn}
            />
          </View>
        </ScrollView>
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
  sectionTitle: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 15.5,
    color: AUTH_COLORS.textTitle,
    marginBottom: AUTH_SPACE.md,
  },
  faqList: {
    gap: AUTH_SPACE.sm + 2,
    marginBottom: AUTH_SPACE.xxl,
  },
  faqCard: {
    backgroundColor: "rgba(38, 25, 68, 0.78)",
    borderRadius: AUTH_RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.18)",
    padding: AUTH_SPACE.base,
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  faqQuestion: {
    flex: 1,
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 13.5,
    lineHeight: 19,
    color: AUTH_COLORS.label,
  },
  faqAnswer: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18.5,
    color: AUTH_COLORS.textBody,
    marginTop: 10,
  },
  contactCard: {
    backgroundColor: "rgba(38, 25, 68, 0.82)",
    borderRadius: AUTH_RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.22)",
    padding: AUTH_SPACE.xl,
    alignItems: "center",
  },
  contactTitle: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 17,
    color: AUTH_COLORS.textTitle,
    marginTop: AUTH_SPACE.sm,
  },
  contactSub: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: AUTH_COLORS.textBody,
    textAlign: "center",
    marginTop: 6,
    marginBottom: AUTH_SPACE.lg,
  },
  emailBtn: { width: "100%" },
});
