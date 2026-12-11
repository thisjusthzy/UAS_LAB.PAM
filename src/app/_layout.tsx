// Root layout — Nightly App with Supabase Session
import AuthScreen from "@/components/nightly/AuthScreen";
import NightlyTabs from "@/components/nightly/NightlyTabs";
import { RoutineProvider } from "@/store/routine-store";
import { supabase } from "@/supabase";
import { Session } from "@supabase/supabase-js";
import { DarkTheme, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setCheckingSession(false);
      SplashScreen.hideAsync();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (checkingSession) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#0D0E15",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color="#6C5CE7" />
      </View>
    );
  }

  return (
    <ThemeProvider value={DarkTheme}>
      <StatusBar style="light" />
      {session ? (
        <RoutineProvider>
          <NightlyTabs />
        </RoutineProvider>
      ) : (
        <AuthScreen />
      )}
    </ThemeProvider>
  );
}
