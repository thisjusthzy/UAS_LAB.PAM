import { NightBackground } from "@/components/nightly/ui/NightBackground";
import { SplashMoonCatIllustration } from "@/components/nightly/ui/NightlyIllustrations";
import {
  AUTH_COLORS,
  AUTH_COPY,
  AUTH_FONTS,
} from "@/constants/onboarding-auth-theme";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface SplashViewProps {
  /** Called once the splash intro progress completes */
  onComplete?: () => void;
  durationMs?: number;
}

export function SplashView({
  onComplete,
  durationMs = 1750,
}: SplashViewProps) {
  const { width } = useWindowDimensions();
  const illustrationSize = Math.min(260, Math.max(200, width * 0.64));
  const [progress] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(progress, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
    ]).start(({ finished }) => {
      if (finished && onComplete) {
        onComplete();
      }
    });
  }, [durationMs, fade, onComplete, progress]);

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["18%", "100%"],
  });

  return (
    <NightBackground>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <Animated.View style={[styles.container, { opacity: fade }]}>
          <View style={styles.centerBlock}>
            <SplashMoonCatIllustration size={illustrationSize} />
            <Text style={styles.brand}>{AUTH_COPY.brand}</Text>
            <Text style={styles.tagline}>{AUTH_COPY.splash.tagline}</Text>
          </View>

          <View style={styles.bottomBlock}>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFillWrap, { width: fillWidth }]}>
                <LinearGradient
                  colors={[AUTH_COLORS.btnGradStart, AUTH_COLORS.btnGradEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.progressFill}
                />
              </Animated.View>
            </View>
            <Text style={styles.loadingText}>{AUTH_COPY.splash.loading}</Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </NightBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingBottom: 112,
  },
  centerBlock: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
  },
  brand: {
    fontFamily: AUTH_FONTS.extraBold,
    fontSize: 30,
    color: AUTH_COLORS.textTitle,
    letterSpacing: 3.4,
    marginTop: -6,
  },
  tagline: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 13.5,
    color: AUTH_COLORS.textBody,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  bottomBlock: {
    width: "100%",
    alignItems: "center",
    gap: 12,
  },
  progressTrack: {
    width: 146,
    height: 4,
    borderRadius: 999,
    backgroundColor: AUTH_COLORS.progressTrack,
    overflow: "hidden",
  },
  progressFillWrap: {
    height: "100%",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    flex: 1,
  },
  loadingText: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 12,
    color: AUTH_COLORS.textMuted,
    letterSpacing: 0.2,
  },
});
