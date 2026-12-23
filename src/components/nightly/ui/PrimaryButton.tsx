import {
  AUTH_COLORS,
  AUTH_FONTS,
  AUTH_RADIUS,
} from "@/constants/onboarding-auth-theme";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from "react-native";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[styles.wrap, isDisabled && styles.wrapDisabled, style]}
    >
      <LinearGradient
        colors={[AUTH_COLORS.btnGradStart, AUTH_COLORS.btnGradEnd]}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.8 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator size="small" color={AUTH_COLORS.btnText} />
        ) : (
          <Text style={styles.label}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: AUTH_RADIUS.pill,
    shadowColor: AUTH_COLORS.btnShadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.34,
    shadowRadius: 16,
    elevation: 8,
  },
  wrapDisabled: {
    opacity: 0.65,
  },
  gradient: {
    height: 54,
    borderRadius: AUTH_RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  label: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 15,
    color: AUTH_COLORS.btnText,
    letterSpacing: 0.2,
  },
});
