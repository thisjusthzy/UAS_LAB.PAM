// NightlyTabs — premium floating bottom navigation (Expo Router native approach)
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, R, S } from '@/constants/nightly-theme';
import { HomeIcon, ProgressIcon, RoutineIcon } from '@/components/nightly/NightlyIcons';

// Floating bar background — rendered as tabBarBackground
function FloatingBackground() {
  return (
    <View style={bg.wrap} pointerEvents="none">
      <View style={bg.bar} />
    </View>
  );
}

const bg = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    paddingHorizontal: S.lg,
    paddingBottom: 0,
  },
  bar: {
    backgroundColor: C.bgCard,
    borderRadius: R.xl,
    borderWidth: 1,
    borderColor: 'rgba(185,138,245,0.18)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.40,
    shadowRadius: 24,
    elevation: 20,
    ...StyleSheet.absoluteFill,
    marginHorizontal: S.lg,
    marginVertical: S.sm,
  },
});

export default function NightlyTabs() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = 62 + insets.bottom;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // ── Tab bar container ──────────────────────────────────────
        tabBarStyle: {
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          height: tabBarHeight,
          paddingBottom: insets.bottom + 6,
          paddingTop: 8,
          paddingHorizontal: S.lg,
          position: 'absolute',
        },
        tabBarBackground: () => <FloatingBackground />,

        // ── Colors ───────────────────────────────────────────────
        tabBarActiveTintColor: C.lavenderSoft,
        tabBarInactiveTintColor: C.textDim,

        // ── Label ────────────────────────────────────────────────
        tabBarLabelStyle: {
          fontSize: F.xxs,
          fontWeight: '700',
          letterSpacing: 0.3,
          marginTop: 1,
        },
        tabBarItemStyle: {
          gap: 2,
          borderRadius: R.md,
        },

        // ── Active indicator pill ─────────────────────────────────
        tabBarActiveBackgroundColor: 'rgba(185,138,245,0.14)',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <HomeIcon size={21} color={color ?? C.textDim} strokeWidth={1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="routine"
        options={{
          title: 'Routine',
          tabBarIcon: ({ color }) => (
            <RoutineIcon size={21} color={color ?? C.textDim} strokeWidth={1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => (
            <ProgressIcon size={21} color={color ?? C.textDim} strokeWidth={1.75} />
          ),
        }}
      />
      {/* Hidden screens */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
