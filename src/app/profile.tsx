import { NightBackground } from "@/components/nightly/ui/NightBackground";
import { ProfileAvatar } from "@/components/nightly/ui/ProfileAvatar";
import {
  AUTH_COLORS,
  AUTH_FONTS,
  AUTH_RADIUS,
  AUTH_SPACE,
} from "@/constants/onboarding-auth-theme";
import { useUserProfile } from "@/store/profile-store";
import { useRoutine } from "@/store/routine-store";
import { supabase } from "@/supabase";
import { formatHHMMTo12hDisplay } from "@/utils/auth-validation";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const {
    nickname,
    email,
    avatarUri,
    bedtime,
    reminderEnabled,
    reminderTime,
    clearProfileState,
  } = useUserProfile();
  const { items } = useRoutine();
  const [loggingOut, setLoggingOut] = useState(false);

  const completed = items.filter((i) => i.completed).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const displayName =
    nickname || (email ? email.split("@")[0] : "Nightly User");
  const bedtimeLabel = formatHHMMTo12hDisplay(bedtime);
  const reminderBadge = reminderEnabled
    ? formatHHMMTo12hDisplay(reminderTime)
    : "Off";

  const performLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await supabase.auth.signOut();
      clearProfileState();
      router.replace("/(auth)/login");
    } catch {
      Alert.alert("Logout Failed", "Could not sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleLogoutPress = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to log out?")) {
        void performLogout();
      }
      return;
    }

    Alert.alert("Log Out", "Are you sure you want to log out of NIGHTLY?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () => void performLogout(),
      },
    ]);
  };

  return (
    <NightBackground>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.navigate("/")}
            hitSlop={12}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
          >
            <Ionicons name="chevron-back" size={24} color={AUTH_COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Avatar + Identity */}
          <View style={styles.identityBlock}>
            <ProfileAvatar
              key={avatarUri ?? "default"}
              uri={avatarUri}
              size={110}
              showGlow
              borderWidth={2.5}
            />
            <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
              {displayName}
            </Text>
            <Text style={styles.email} numberOfLines={1} ellipsizeMode="tail">
              {email || "—"}
            </Text>

            <TouchableOpacity
              activeOpacity={0.86}
              onPress={() => router.navigate("/edit-profile")}
              style={styles.editBtnWrap}
              accessibilityRole="button"
              accessibilityLabel="Edit Profile"
            >
              <LinearGradient
                colors={[AUTH_COLORS.btnGradStart, AUTH_COLORS.btnGradEnd]}
                start={{ x: 0, y: 0.2 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.editBtn}
              >
                <Ionicons
                  name="pencil-outline"
                  size={16}
                  color={AUTH_COLORS.btnText}
                />
                <Text style={styles.editBtnText}>Edit Profile</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Tonight's Activity */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tonight&apos;s Activity</Text>
            <TouchableOpacity
              activeOpacity={0.84}
              onPress={() => router.navigate("/routine")}
              style={styles.activityCard}
              accessibilityRole="button"
              accessibilityLabel="Open tonight's routine"
            >
              <View style={styles.activityTop}>
                <Text style={styles.activityCount}>
                  {completed} of {total} tasks completed
                </Text>
                <Text style={styles.activityPct}>{pct}%</Text>
              </View>
              <View style={styles.barTrack}>
                <LinearGradient
                  colors={[AUTH_COLORS.btnGradStart, AUTH_COLORS.btnGradEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.barFill, { width: `${pct}%` }]}
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* Preferences */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <View style={styles.prefsCard}>
              <TouchableOpacity
                activeOpacity={0.78}
                onPress={() => router.navigate("/reminders")}
                style={[styles.prefRow, styles.prefRowBorder]}
                accessibilityRole="button"
              >
                <View style={styles.prefLeft}>
                  <Ionicons
                    name="notifications-outline"
                    size={20}
                    color={AUTH_COLORS.textLink}
                  />
                  <Text style={styles.prefLabel}>Reminders</Text>
                </View>
                <View style={styles.prefRight}>
                  <Text style={styles.prefValue}>{reminderBadge}</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={AUTH_COLORS.textMuted}
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.78}
                onPress={() => router.navigate("/bedtime-goal")}
                style={[styles.prefRow, styles.prefRowBorder]}
                accessibilityRole="button"
              >
                <View style={styles.prefLeft}>
                  <Ionicons
                    name="time-outline"
                    size={20}
                    color={AUTH_COLORS.textLink}
                  />
                  <Text style={styles.prefLabel}>Bedtime Goal</Text>
                </View>
                <View style={styles.prefRight}>
                  <Text style={styles.prefValue}>{bedtimeLabel}</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={AUTH_COLORS.textMuted}
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.78}
                onPress={() => router.navigate("/help-support")}
                style={styles.prefRow}
                accessibilityRole="button"
              >
                <View style={styles.prefLeft}>
                  <Ionicons
                    name="help-circle-outline"
                    size={20}
                    color={AUTH_COLORS.textLink}
                  />
                  <Text style={styles.prefLabel}>Help & Support</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={AUTH_COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Soft red Logout button */}
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={handleLogoutPress}
            disabled={loggingOut}
            style={styles.logoutBtn}
            accessibilityRole="button"
            accessibilityLabel="Logout"
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color="#FCA5A5" />
            ) : (
              <>
                <Ionicons name="log-out-outline" size={18} color="#FCA5A5" />
                <Text style={styles.logoutText}>Logout</Text>
              </>
            )}
          </TouchableOpacity>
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
  identityBlock: {
    alignItems: "center",
    marginBottom: AUTH_SPACE.xxl,
  },
  name: {
    fontFamily: AUTH_FONTS.extraBold,
    fontSize: 26,
    color: AUTH_COLORS.textTitle,
    marginTop: AUTH_SPACE.base,
    maxWidth: 300,
    letterSpacing: -0.4,
  },
  email: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 13.5,
    color: AUTH_COLORS.textBody,
    marginTop: 4,
    maxWidth: 300,
  },
  editBtnWrap: {
    marginTop: AUTH_SPACE.base,
    borderRadius: AUTH_RADIUS.pill,
    shadowColor: AUTH_COLORS.btnShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  editBtn: {
    height: 42,
    paddingHorizontal: 22,
    borderRadius: AUTH_RADIUS.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  editBtnText: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 14,
    color: AUTH_COLORS.btnText,
  },
  section: { marginBottom: AUTH_SPACE.xl },
  sectionTitle: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 16,
    color: AUTH_COLORS.textTitle,
    marginBottom: AUTH_SPACE.sm + 2,
    paddingHorizontal: 2,
  },
  activityCard: {
    backgroundColor: "rgba(38, 25, 68, 0.78)",
    borderRadius: AUTH_RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.2)",
    padding: AUTH_SPACE.base,
  },
  activityTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  activityCount: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 13.5,
    color: AUTH_COLORS.label,
  },
  activityPct: {
    fontFamily: AUTH_FONTS.extraBold,
    fontSize: 16,
    color: AUTH_COLORS.textLink,
  },
  barTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: "rgba(212, 184, 255, 0.16)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
  },
  prefsCard: {
    backgroundColor: "rgba(38, 25, 68, 0.78)",
    borderRadius: AUTH_RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(212, 184, 255, 0.2)",
    overflow: "hidden",
  },
  prefRow: {
    height: 58,
    paddingHorizontal: AUTH_SPACE.base,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  prefRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(212, 184, 255, 0.12)",
  },
  prefLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  prefLabel: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 14.5,
    color: AUTH_COLORS.label,
  },
  prefRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  prefValue: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 13,
    color: AUTH_COLORS.textBody,
  },
  logoutBtn: {
    height: 52,
    borderRadius: AUTH_RADIUS.pill,
    backgroundColor: "rgba(239, 68, 68, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(248, 113, 113, 0.34)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: AUTH_SPACE.sm,
  },
  logoutText: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 14.5,
    color: "#FCA5A5",
  },
});
