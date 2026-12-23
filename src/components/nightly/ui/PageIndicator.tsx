import { AUTH_COLORS } from "@/constants/onboarding-auth-theme";
import React from "react";
import { StyleSheet, View } from "react-native";

interface PageIndicatorProps {
  total: number;
  activeIndex: number;
}

export function PageIndicator({ total, activeIndex }: PageIndicatorProps) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {Array.from({ length: total }).map((_, idx) => {
        const isActive = idx === activeIndex;
        return (
          <View
            key={idx}
            style={[styles.dot, isActive ? styles.dotActive : styles.dotInactive]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  dot: {
    height: 6,
    borderRadius: 999,
  },
  dotActive: {
    width: 22,
    backgroundColor: AUTH_COLORS.indicatorActive,
  },
  dotInactive: {
    width: 6,
    backgroundColor: AUTH_COLORS.indicatorInactive,
  },
});
