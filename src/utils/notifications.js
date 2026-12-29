import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { showAlert } from "./alert";
import { getDays } from "./dates";
import { inMinutes } from "./goals";

const isWeb = Platform.OS === "web";
export const canRemind = !isWeb; // the browser can't, so it doesn't show the reminders
const CHANNEL = "reminders";
const DAILY_ID = "daily-reminder";
export const TIMER_ID = "timer";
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

// with a weekday it comes once a week, 1 is Sunday and 7 is Saturday
function schedule(id, time, content, weekday) {
    const [hour, minute] = time.split(":").map(Number);
    const { DAILY, WEEKLY } = Notifications.SchedulableTriggerInputTypes;
    return Notifications.scheduleNotificationAsync({
        identifier: id,
        content,
        trigger: {
            ...(weekday ? { type: WEEKLY, weekday } : { type: DAILY }),
            hour,
            minute,
            channelId: CHANNEL,
        },
    });
}

// one for every day, or one for each chosen day. The iPhone allows only 64
async function scheduleHabit(habit) {
    const content = {
        title: habit.name,
        body: "Time for your habit.",
        data: { habitId: habit.id },
    };
    const days = getDays(habit);
    if (days.length === 7) return schedule(`habit-${habit.id}`, habit.reminder_time, content);

    for (const day of days) {
        await schedule(`habit-${habit.id}-${day}`, habit.reminder_time, content, (day % 7) + 1);
    }
}

// all but the end of a timer
async function cancelReminders() {
    for (const { identifier } of await Notifications.getAllScheduledNotificationsAsync()) {
        if (identifier !== TIMER_ID) await Notifications.cancelScheduledNotificationAsync(identifier);
    }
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
    if (!granted) showAlert("Allow notifications in your phone settings.");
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
        await cancelReminders();
        if ((await getDailyReminder()).on) await scheduleDaily();

        for (const habit of habits) {
            if (habit.reminder_time) await scheduleHabit(habit);
        }
    });
}

// when a timer is over. The phone asks for permission the first time, the timer works also without it
export function scheduleTimerNotification(habit, endsAt) {
    if (isWeb) return;
    return addToQueue(async () => {
        await createChannel();
        const { granted } = await Notifications.requestPermissionsAsync();
        if (!granted || endsAt <= Date.now()) return;
        await Notifications.scheduleNotificationAsync({
            identifier: TIMER_ID,
            content: { title: habit.name, body: `${inMinutes(habit.target)} done.`, data: { habitId: habit.id } },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: endsAt, channelId: CHANNEL },
        });
    });
}

export function cancelTimerNotification() {
    if (isWeb) return;
    return addToQueue(() => Notifications.cancelScheduledNotificationAsync(TIMER_ID));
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
