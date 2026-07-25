import * as Notifications from "expo-notifications";

export async function requestNotificationPermission() {
  const permission = await Notifications.requestPermissionsAsync();

  return permission.status === "granted";
}

export async function scheduleHabitReminder(hour = 20, minute = 0) {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Habit Reminder 🔥",
      body: "Don't forget to complete your habits today.",
    },

    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function removeReminder() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
