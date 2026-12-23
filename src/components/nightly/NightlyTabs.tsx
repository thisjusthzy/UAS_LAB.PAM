// NightlyTabs — Liquid bulge floating bottom navigation
import { HomeIcon, ProgressIcon, RoutineIcon } from '@/components/nightly/NightlyIcons';
import { LiquidBulgeTabBar } from '@/components/nightly/ui/LiquidBulgeTabBar';
import { C } from '@/constants/nightly-theme';
import { Tabs } from 'expo-router';
import React from 'react';

const VISIBLE_TABS = ['index', 'routine', 'progress'] as const;

export default function NightlyTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: C.bg },
      }}
      tabBar={(props) => (
        <LiquidBulgeTabBar
          state={props.state}
          descriptors={props.descriptors}
          insets={props.insets}
          visibleRouteNames={VISIBLE_TABS}
          onTabPress={(routeKey, focused) => {
            const event = props.emitter.emit({
              type: 'tabPress',
              target: routeKey,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              props.navigateToTab(routeKey);
            }
          }}
          onTabLongPress={(routeKey) => {
            props.emitter.emit({
              type: 'tabLongPress',
              target: routeKey,
            });
          }}
        />
      )}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <HomeIcon
              size={size}
              color={typeof color === 'string' ? color : C.textDim}
              strokeWidth={1.9}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="routine"
        options={{
          title: 'Routine',
          tabBarIcon: ({ color, size }) => (
            <RoutineIcon
              size={size}
              color={typeof color === 'string' ? color : C.textDim}
              strokeWidth={1.9}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, size }) => (
            <ProgressIcon
              size={size}
              color={typeof color === 'string' ? color : C.textDim}
              strokeWidth={1.9}
            />
          ),
        }}
      />
      {/* Secondary screens: kept declared without `href: null` because Expo Router SDK 58
          auto-redirects focused `href: null` tabs back to `index` via useVisibleTabsWithRedirect.
          LiquidBulgeTabBar uses `visibleRouteNames` to keep them out of the bar and hide the bar when active. */}
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      <Tabs.Screen name="edit-profile" options={{ title: 'Edit Profile' }} />
      <Tabs.Screen name="reminders" options={{ title: 'Reminders' }} />
      <Tabs.Screen name="bedtime-goal" options={{ title: 'Bedtime Goal' }} />
      <Tabs.Screen name="help-support" options={{ title: 'Help & Support' }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
      <Tabs.Screen name="(auth)" options={{ href: null }} />
    </Tabs>
  );
}
