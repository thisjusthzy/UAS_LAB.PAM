import { Platform } from "react-native";

export interface ReminderScheduleResult {
  ok: boolean;
  notificationId?: string | null;
  error?: string;
}

const REMINDER_CHANNEL_ID = "nightly-bedtime-reminders";
let handlerConfigured = false;

async function getNotificationsModule() {
  if (Platform.OS === "web") return null;
  const Notifications = await import("expo-notifications");
  if (!handlerConfigured) {
    handlerConfigured = true;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  }
  return Notifications;
}

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  const Notifications = await getNotificationsModule();
  if (!Notifications) return;

  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: "Bedtime Reminders",
    description:
      "Daily gentle reminders to start your nightly wind-down routine.",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 120, 200],
    lightColor: "#B28CFF",
    sound: "default",
  });
}

export async function requestReminderPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const Notifications = await getNotificationsModule();
    if (!Notifications) return false;
    await ensureAndroidChannel();

    const current = await Notifications.getPermissionsAsync();
    if (current.status === "granted") return true;

    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === "granted";
  } catch {
    return false;
  }
}

export async function cancelScheduledReminder(
  notificationId?: string | null,
): Promise<void> {
  if (Platform.OS === "web" || !notificationId) return;
  try {
    const Notifications = await getNotificationsModule();
    if (!Notifications) return;
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Already cancelled or non-existent
  }
}

export async function scheduleDailyBedtimeReminder(
  hour: number,
  minute: number,
  previousNotificationId?: string | null,
): Promise<ReminderScheduleResult> {
  if (Platform.OS === "web") {
    return {
      ok: false,
      error:
        "Scheduled local notifications are only supported on Android and iOS devices.",
    };
  }

  try {
    const Notifications = await getNotificationsModule();
    if (!Notifications) {
      return { ok: false, error: "Notifications module is unavailable." };
    }

    const granted = await requestReminderPermissions();
    if (!granted) {
      return {
        ok: false,
        error:
          "Notification permission was denied. Enable notifications for NIGHTLY in your device settings.",
      };
    }

    if (previousNotificationId) {
      await cancelScheduledReminder(previousNotificationId);
    }

    await ensureAndroidChannel();

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Time to wind down 🌙",
        body: "Your peaceful NIGHTLY bedtime routine is waiting for you.",
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: REMINDER_CHANNEL_ID,
      },
    });

    return { ok: true, notificationId: id };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not schedule reminder notification.";
    return { ok: false, error: message };
  }
}
