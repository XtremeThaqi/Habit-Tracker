import { Alert, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

const isWeb = Platform.OS === "web";
const CHANNEL = "reminders";
const DAILY_ID = "daily-reminder";
const DAILY_KEY = "@habit_reminder_enabled";
const DAILY_TIME = "20:00";

// jobs run one after another, so an old sync can't finish after a newer one
let queue = Promise.resolve();

function addToQueue(job) {
  queue = queue.then(job).catch((error) => console.log("Reminder error:", error.message));
  return queue;
}

async function createChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: "Reminders",
    importance: Notifications.AndroidImportance.HIGH,
  });
}

function schedule(id, time, content) {
  const [hour, minute] = time.split(":").map(Number);
  return Notifications.scheduleNotificationAsync({
    identifier: id,
    content,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL,
    },
  });
}

function scheduleDaily() {
  return schedule(DAILY_ID, DAILY_TIME, {
    title: "Habit Reminder 🔥",
    body: "Don't forget to complete your habits today.",
  });
}

// call this only when the user turns a reminder on
export async function askForPermission() {
  if (isWeb) return true;
  await createChannel();
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) Alert.alert("Allow notifications in your phone settings.");
  return granted;
}

export async function isDailyReminderOn() {
  return (await AsyncStorage.getItem(DAILY_KEY)) === "true";
}

export async function setDailyReminder(on) {
  await AsyncStorage.setItem(DAILY_KEY, String(on));
  if (isWeb) return;
  await addToQueue(() =>
    on ? scheduleDaily() : Notifications.cancelScheduledNotificationAsync(DAILY_ID)
  );
}

export function syncReminders(habits) {
  if (isWeb) return;
  return addToQueue(async () => {
    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) return;

    await createChannel();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (await isDailyReminderOn()) await scheduleDaily();

    for (const habit of habits) {
      if (!habit.reminder_time) continue;
      await schedule(`habit-${habit.id}`, habit.reminder_time, {
        title: `⏰ Log (${habit.name})!`,
        body: "Don't forget to log your habit today!",
        data: { habitId: habit.id },
      });
    }
  });
}

export function cancelAllReminders() {
  if (isWeb) return;
  return addToQueue(() => Notifications.cancelAllScheduledNotificationsAsync());
}
