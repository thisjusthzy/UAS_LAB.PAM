// Design tokens & copy constants for Nightly Splash, Onboarding, Login & Sign Up
// Kept separate from nightly-theme.ts so existing Home/Routine/Progress screens stay untouched.

export const AUTH_COLORS = {
  // Background gradient (top -> bottom)
  bgTop: "#0F0A1F",
  bgMid: "#1B1138",
  bgBottom: "#2D1B5A",

  // Clouds (layered bottom silhouettes)
  cloudBack: "rgba(74, 46, 138, 0.36)",
  cloudMid: "rgba(92, 57, 168, 0.48)",
  cloudFront: "rgba(122, 82, 204, 0.62)",
  cloudHighlight: "rgba(167, 132, 240, 0.28)",

  // Primary button gradient (pill)
  btnGradStart: "#D4B8FF",
  btnGradEnd: "#B28CFF",
  btnText: "#1C1036",
  btnShadow: "#B28CFF",

  // Inputs
  inputBg: "rgba(31, 20, 56, 0.72)",
  inputBgFocused: "rgba(42, 27, 74, 0.85)",
  inputBorder: "rgba(182, 150, 255, 0.28)",
  inputBorderFocused: "rgba(212, 184, 255, 0.75)",
  inputBorderError: "rgba(248, 113, 113, 0.8)",
  inputText: "#F7F3FF",
  inputPlaceholder: "#8A7AA8",
  inputIcon: "#A996C9",

  // Secondary / Social button
  socialBg: "rgba(31, 20, 56, 0.58)",
  socialBorder: "rgba(182, 150, 255, 0.26)",
  socialText: "#F7F3FF",

  // Typography
  textTitle: "#FFFFFF",
  textBody: "#B8A9D4",
  textMuted: "#9A89B8",
  textLink: "#D4B8FF",
  textSkip: "#CBBCE6",
  label: "#F5F0FF",

  // Misc
  circleHalo: "rgba(148, 114, 224, 0.16)",
  circleHaloBorder: "rgba(198, 174, 255, 0.14)",
  badgeBg: "rgba(52, 34, 94, 0.92)",
  badgeBorder: "rgba(212, 184, 255, 0.35)",
  dividerLine: "rgba(182, 150, 255, 0.2)",
  indicatorActive: "#D4B8FF",
  indicatorInactive: "rgba(184, 169, 212, 0.32)",
  progressTrack: "rgba(212, 184, 255, 0.2)",
  progressFill: "#D4B8FF",
  errorBg: "rgba(239, 68, 68, 0.14)",
  errorBorder: "rgba(248, 113, 113, 0.38)",
  errorText: "#FCA5A5",
  infoBg: "rgba(180, 145, 255, 0.14)",
  infoBorder: "rgba(212, 184, 255, 0.36)",
  infoText: "#E9DDFF",
  star: "#F5EEFF",
  starSoft: "#CBB2FF",
  white: "#FFFFFF",
} as const;

export const AUTH_FONTS = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semiBold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extraBold: "Inter_800ExtraBold",
} as const;

export const AUTH_SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 44,
} as const;

export const AUTH_RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999,
} as const;

export const AUTH_COPY = {
  brand: "NIGHTLY",
  splash: {
    tagline: "Your peaceful bedtime routine companion",
    loading: "Preparing tonight's sky...",
  },
  onboarding: {
    skip: "Skip",
    next: "Next",
    getStarted: "Get Started",
    slides: [
      {
        key: "routine",
        title: "Build Your Calm\nNight Routine",
        description:
          "Organize relaxing evening habits from skincare to reading before bedtime.",
      },
      {
        key: "timer",
        title: "Guided Timer &\nGentle Sleep Alarm",
        description:
          "Stay screen-free with step-by-step timers and soothing wind-down reminders.",
        timerValue: "15:00",
        timerLabel: "FOCUS TIMER",
        alarmTime: "22:30",
      },
      {
        key: "tracker",
        title: "Track Progress &\nSleep Better Every Night",
        description:
          "Celebrate your nightly milestones and wake up refreshed every morning.",
        streakBadge: "7 Nights Streak!",
      },
    ],
  },
  login: {
    title: "Welcome Back!",
    subtitle: "Sign in to continue your night routine.",
    emailLabel: "Email or Username",
    emailPlaceholder: "you@email.com",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••••",
    forgotPassword: "Forgot Password?",
    submit: "Sign In",
    divider: "or continue with",
    google: "Continue with Google",
    noAccount: "Don't have an account?",
    signUpLink: "Sign Up",
  },
  signup: {
    title: "Create Account",
    subtitle: "Start building healthier bedtime habits tonight.",
    nicknameLabel: "Nickname",
    nicknamePlaceholder: "Your name",
    emailLabel: "Email",
    emailPlaceholder: "you@email.com",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••••",
    bedtimeLabel: "Target Bedtime",
    defaultBedtime: "22:30",
    sleepGoal: "8h sleep goal",
    submit: "Create Account",
    hasAccount: "Already have an account?",
    signInLink: "Sign In",
  },
} as const;

// Reference frame 390x844 helper (responsive clamp)
export const REF_WIDTH = 390;
export const REF_HEIGHT = 844;
