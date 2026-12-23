// Root layout — Nightly App with Inter font, Splash, Onboarding, Auth & Supabase Session
import NightlyTabs from "@/components/nightly/NightlyTabs";
import { SplashView } from "@/components/nightly/SplashView";
import { AUTH_COLORS } from "@/constants/onboarding-auth-theme";
import { UserProfileProvider } from "@/store/profile-store";
import { RoutineProvider } from "@/store/routine-store";
import { supabase } from "@/supabase";
import { getHasSeenOnboarding } from "@/utils/onboarding-storage";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Session } from "@supabase/supabase-js";
import {
  DarkTheme,
  router,
  Slot,
  ThemeProvider,
  useSegments,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(
    null,
  );
  const [splashAnimDone, setSplashAnimDone] = useState(false);

  const segments = useSegments();
  const inAuthGroup = segments[0] === "(auth)";

  const fontsReady = fontsLoaded || Boolean(fontError);
  const dataReady = !checkingSession && hasSeenOnboarding !== null;
  const appReady = fontsReady && dataReady && splashAnimDone;

  // Hide native splash as soon as fonts are ready so our custom animated SplashView displays smoothly
  useEffect(() => {
    if (fontsReady) {
      void SplashScreen.hideAsync();
    }
  }, [fontsReady]);

  // Load persisted session & onboarding status
  useEffect(() => {
    let mounted = true;

    Promise.all([supabase.auth.getSession(), getHasSeenOnboarding()]).then(
      ([{ data }, seen]) => {
        if (!mounted) return;
        setSession(data.session);
        setHasSeenOnboarding(seen);
        setCheckingSession(false);
      },
    );

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (!nextSession) {
        void getHasSeenOnboarding().then((seen) => {
          if (mounted) setHasSeenOnboarding(seen);
        });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSplashComplete = useCallback(() => {
    setSplashAnimDone(true);
  }, []);

  // Redirect logic once Splash finishes
  const redirectTarget =
    appReady && !session && !inAuthGroup
      ? hasSeenOnboarding
        ? "/(auth)/login"
        : "/(auth)/onboarding"
      : appReady && session && inAuthGroup
        ? "/"
        : null;

  return (
    <ThemeProvider value={DarkTheme}>
      <StatusBar style="light" />
      <UserProfileProvider>
        <RoutineProvider>
          {fontsReady && dataReady ? (
            session ? (
              <>
                <NightlyTabs />
                {redirectTarget === "/" ? <AutoRedirect href="/" /> : null}
              </>
            ) : (
              <View style={{ flex: 1, backgroundColor: AUTH_COLORS.bgTop }}>
                <Slot />
                {!inAuthGroup ? (
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: AUTH_COLORS.bgTop,
                    }}
                  />
                ) : null}
                {redirectTarget && redirectTarget !== "/" ? (
                  <AutoRedirect href={redirectTarget} />
                ) : null}
              </View>
            )
          ) : (
            <View style={{ flex: 1, backgroundColor: AUTH_COLORS.bgTop }} />
          )}
        </RoutineProvider>
      </UserProfileProvider>

      {!appReady && fontsReady ? (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        >
          <SplashView onComplete={handleSplashComplete} />
        </View>
      ) : null}
    </ThemeProvider>
  );
}

function AutoRedirect({
  href,
}: {
  href: "/" | "/(auth)/login" | "/(auth)/onboarding";
}) {
  useEffect(() => {
    router.replace(href);
  }, [href]);
  return null;
}
