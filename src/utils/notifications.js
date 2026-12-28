import { Alert, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

const isWeb = Platform.OS === "web";
const CHANNEL = "reminders";
const DAILY_ID = "daily-reminder";
const DAILY_KEY = "@habit_reminder_enabled";
const DAILY_TIME_KEY = "@habit_reminder_time";
export const DEFAULT_TIME = "20:00";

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

async function scheduleDaily() {
  const { time } = await getDailyReminder();
  return schedule(DAILY_ID, time, {
    title: "Habit",
    body: "Don't forget your habits today.",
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

export async function getDailyReminder() {
  const on = (await AsyncStorage.getItem(DAILY_KEY)) === "true";
  const time = (await AsyncStorage.getItem(DAILY_TIME_KEY)) || DEFAULT_TIME;
  return { on, time };
}

export async function setDailyReminder(on) {
  await AsyncStorage.setItem(DAILY_KEY, String(on));
  if (isWeb) return;
  await addToQueue(() =>
    on ? scheduleDaily() : Notifications.cancelScheduledNotificationAsync(DAILY_ID)
  );
}

// it has the same id as before, so the phone replaces the old time
export async function setDailyTime(time) {
  await AsyncStorage.setItem(DAILY_TIME_KEY, time);
  if (isWeb) return;
  await addToQueue(scheduleDaily);
}

export function syncReminders(habits) {
  if (isWeb) return;
  return addToQueue(async () => {
    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) return;

    await createChannel();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if ((await getDailyReminder()).on) await scheduleDaily();

    for (const habit of habits) {
      if (!habit.reminder_time) continue;
      await schedule(`habit-${habit.id}`, habit.reminder_time, {
        title: habit.name,
        body: "Time for your habit.",
        data: { habitId: habit.id },
      });
    }
  });
}

// true when a tap on a reminder started the app
export function wasOpenedFromReminder() {
  if (isWeb || !Notifications.getLastNotificationResponse()) return false;
  Notifications.clearLastNotificationResponse();
  return true;
}

export function cancelAllReminders() {
  if (isWeb) return;
  return addToQueue(() => Notifications.cancelAllScheduledNotificationsAsync());
}
