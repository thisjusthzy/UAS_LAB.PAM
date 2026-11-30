// Root layout — Nightly App
import { DarkTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { RoutineProvider } from '@/store/routine-store';
import NightlyTabs from '@/components/nightly/NightlyTabs';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <ThemeProvider value={DarkTheme}>
      <RoutineProvider>
        <StatusBar style="light" />
        <NightlyTabs />
      </RoutineProvider>
    </ThemeProvider>
  );
}
