import { AppHeader } from "@/components/nightly/ui/AppHeader";
import { NightBackground } from "@/components/nightly/ui/NightBackground";
import {
  ChecklistIllustration,
  SleepCatIllustration,
  TimerRingIllustration,
} from "@/components/nightly/ui/NightlyIllustrations";
import { PageIndicator } from "@/components/nightly/ui/PageIndicator";
import { PrimaryButton } from "@/components/nightly/ui/PrimaryButton";
import {
  AUTH_COLORS,
  AUTH_COPY,
  AUTH_FONTS,
  AUTH_SPACE,
} from "@/constants/onboarding-auth-theme";
import { setHasSeenOnboarding } from "@/utils/onboarding-storage";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type SlideItem = (typeof AUTH_COPY.onboarding.slides)[number];

const SLIDES = AUTH_COPY.onboarding.slides;

export default function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<SlideItem>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [navigating, setNavigating] = useState(false);

  const illustrationSize = Math.min(248, Math.max(196, Math.min(width * 0.62, height * 0.31)));
  const isLastSlide = activeIndex === SLIDES.length - 1;

  const finishOnboarding = async () => {
    if (navigating) return;
    setNavigating(true);
    await setHasSeenOnboarding(true);
    router.replace("/(auth)/login");
  };

  const handleNext = () => {
    if (isLastSlide) {
      void finishOnboarding();
      return;
    }
    const nextIdx = activeIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIdx, animated: true });
    setActiveIndex(nextIdx);
  };

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / width);
    if (idx >= 0 && idx < SLIDES.length && idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  const renderIllustration = (item: SlideItem) => {
    if (item.key === "routine") {
      return <ChecklistIllustration size={illustrationSize} />;
    }
    if (item.key === "timer") {
      return (
        <TimerRingIllustration
          size={illustrationSize}
          timerValue={item.timerValue}
          timerLabel={item.timerLabel}
          alarmTime={item.alarmTime}
        />
      );
    }
    return (
      <SleepCatIllustration
        size={illustrationSize}
        streakBadge={item.streakBadge}
      />
    );
  };

  return (
    <NightBackground>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.headerWrap}>
          <AppHeader
            align="left"
            rightLabel={!isLastSlide ? AUTH_COPY.onboarding.skip : undefined}
            onRightPress={!isLastSlide ? () => void finishOnboarding() : undefined}
          />
        </View>

        <FlatList
          ref={listRef}
          data={SLIDES}
          keyExtractor={(item) => item.key}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.slide, { width }]}>
              <View style={styles.illustrationWrap}>
                {renderIllustration(item)}
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </View>
            </View>
          )}
        />

        <View style={styles.footer}>
          <PageIndicator total={SLIDES.length} activeIndex={activeIndex} />
          <PrimaryButton
            title={
              isLastSlide
                ? AUTH_COPY.onboarding.getStarted
                : AUTH_COPY.onboarding.next
            }
            onPress={handleNext}
            loading={navigating}
            style={styles.cta}
          />
        </View>
      </SafeAreaView>
    </NightBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: AUTH_SPACE.xl,
    paddingTop: AUTH_SPACE.sm,
  },
  list: {
    flex: 1,
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: AUTH_SPACE.xxl,
  },
  illustrationWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: AUTH_SPACE.xxl,
  },
  textWrap: {
    alignItems: "center",
    maxWidth: 320,
  },
  title: {
    fontFamily: AUTH_FONTS.extraBold,
    fontSize: 24,
    lineHeight: 31,
    color: AUTH_COLORS.textTitle,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  description: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: AUTH_COLORS.textBody,
    textAlign: "center",
    marginTop: AUTH_SPACE.md,
  },
  footer: {
    paddingHorizontal: AUTH_SPACE.xl,
    paddingBottom: 92,
    gap: AUTH_SPACE.xl,
  },
  cta: {
    width: "100%",
  },
});
