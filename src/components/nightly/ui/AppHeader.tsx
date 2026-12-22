import {
  AUTH_COLORS,
  AUTH_COPY,
  AUTH_FONTS,
} from "@/constants/onboarding-auth-theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Path } from "react-native-svg";

interface AppHeaderProps {
  /** Align brand logo+text to left (Onboarding) or center (Login/Sign Up). */
  align?: "left" | "center";
  showBack?: boolean;
  onBack?: () => void;
  rightLabel?: string;
  onRightPress?: () => void;
}

export function NightlyStarLogo({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C12.8 7.4 16.6 11.2 22 12C16.6 12.8 12.8 16.6 12 22C11.2 16.6 7.4 12.8 2 12C7.4 11.2 11.2 7.4 12 2Z"
        fill={AUTH_COLORS.white}
      />
    </Svg>
  );
}

export function AppHeader({
  align = "left",
  showBack = false,
  onBack,
  rightLabel,
  onRightPress,
}: AppHeaderProps) {
  if (align === "center") {
    return (
      <View style={styles.container}>
        <View style={styles.sideLeft}>
          {showBack && onBack ? (
            <TouchableOpacity
              onPress={onBack}
              hitSlop={12}
              style={styles.backBtn}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons
                name="chevron-back"
                size={24}
                color={AUTH_COLORS.white}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.brandRow}>
          <NightlyStarLogo size={14} />
          <Text style={styles.brandTextCenter}>{AUTH_COPY.brand}</Text>
        </View>

        <View style={styles.sideRight}>
          {rightLabel && onRightPress ? (
            <TouchableOpacity
              onPress={onRightPress}
              hitSlop={12}
              accessibilityRole="button"
            >
              <Text style={styles.rightText}>{rightLabel}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <NightlyStarLogo size={15} />
        <Text style={styles.brandTextLeft}>{AUTH_COPY.brand}</Text>
      </View>

      {rightLabel && onRightPress ? (
        <TouchableOpacity
          onPress={onRightPress}
          hitSlop={12}
          accessibilityRole="button"
        >
          <Text style={styles.rightText}>{rightLabel}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholderRight} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sideLeft: {
    width: 44,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  sideRight: {
    width: 44,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  backBtn: {
    marginLeft: -6,
    padding: 4,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  brandTextLeft: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 13,
    color: AUTH_COLORS.white,
    letterSpacing: 1.8,
  },
  brandTextCenter: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 12.5,
    color: AUTH_COLORS.white,
    letterSpacing: 1.8,
  },
  rightText: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 13,
    color: AUTH_COLORS.textSkip,
  },
  placeholderRight: {
    width: 36,
  },
});
