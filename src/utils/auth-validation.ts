// Validation & formatting helpers for Login and Sign Up forms

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidUsername(value: string): boolean {
  return USERNAME_REGEX.test(value.trim());
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  isEmail?: boolean;
}

export function validateLoginIdentifier(raw: string): ValidationResult {
  const value = raw.trim();
  if (!value) {
    return { valid: false, error: "Email or username is required." };
  }
  if (value.includes("@")) {
    if (!isValidEmail(value)) {
      return {
        valid: false,
        error: "Please enter a valid email address.",
        isEmail: true,
      };
    }
    return { valid: true, isEmail: true };
  }
  if (!isValidUsername(value)) {
    return {
      valid: false,
      error: "Enter a valid email address or username (min. 3 characters).",
      isEmail: false,
    };
  }
  return { valid: true, isEmail: false };
}

export function validateLoginPassword(raw: string): ValidationResult {
  if (!raw.trim()) {
    return { valid: false, error: "Password is required." };
  }
  return { valid: true };
}

export function validateSignUpFields(input: {
  nickname: string;
  email: string;
  password: string;
}): {
  nickname?: string;
  email?: string;
  password?: string;
  valid: boolean;
} {
  const errors: { nickname?: string; email?: string; password?: string } = {};

  if (!input.nickname.trim()) {
    errors.nickname = "Nickname is required.";
  } else if (input.nickname.trim().length < 2) {
    errors.nickname = "Nickname must be at least 2 characters.";
  }

  const email = input.email.trim();
  if (!email) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!input.password) {
    errors.password = "Password is required.";
  } else if (input.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return {
    ...errors,
    valid: !errors.nickname && !errors.email && !errors.password,
  };
}

export function formatTimeHHMM(date: Date): string {
  const h = date.getHours().toString().padStart(2, "0");
  const m = date.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function formatBedtimeDisplay(date: Date): string {
  const hhmm = formatTimeHHMM(date);
  const period = date.getHours() >= 12 ? "PM" : "AM";
  return `${hhmm} ${period}`;
}

export function createDefaultBedtimeDate(): Date {
  const d = new Date();
  d.setHours(22, 30, 0, 0);
  return d;
}

export function dateFromHHMM(hhmm: string): Date {
  const parts = hhmm.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  const d = new Date();
  d.setHours(
    Number.isFinite(h) && h >= 0 && h <= 23 ? h : 22,
    Number.isFinite(m) && m >= 0 && m <= 59 ? m : 30,
    0,
    0,
  );
  return d;
}

export function formatHHMMTo12hDisplay(hhmm: string): string {
  const parts = hhmm.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  const safeH = Number.isFinite(h) && h >= 0 && h <= 23 ? h : 22;
  const safeM = Number.isFinite(m) && m >= 0 && m <= 59 ? m : 30;
  const period = safeH >= 12 ? "PM" : "AM";
  const displayH = safeH % 12 === 0 ? 12 : safeH % 12;
  return `${displayH}:${safeM.toString().padStart(2, "0")} ${period}`;
}

export function computeWakeTimeDisplay(hhmm: string, sleepHours = 8): string {
  const parts = hhmm.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  const safeH = Number.isFinite(h) && h >= 0 && h <= 23 ? h : 22;
  const safeM = Number.isFinite(m) && m >= 0 && m <= 59 ? m : 30;
  const wakeTotalMinutes = (safeH * 60 + safeM + sleepHours * 60) % (24 * 60);
  const wh = Math.floor(wakeTotalMinutes / 60);
  const wm = wakeTotalMinutes % 60;
  const period = wh >= 12 ? "PM" : "AM";
  const displayH = wh % 12 === 0 ? 12 : wh % 12;
  return `${displayH}:${wm.toString().padStart(2, "0")} ${period}`;
}

export function mapAuthErrorMessage(err: unknown): string {
  const raw =
    typeof err === "object" && err && "message" in err
      ? String((err as { message: unknown }).message)
      : "";
  const lower = raw.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address before signing in.";
  }
  if (lower.includes("user already registered")) {
    return "This email is already registered. Try signing in instead.";
  }
  if (lower.includes("network") || lower.includes("fetch")) {
    return "Network error. Please check your internet connection.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  return raw || "Something went wrong. Please try again.";
}
