import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../api/api";
import { showAlert } from "./alert";

// the same functions as in notifications.js. The browser can't plan a reminder, so the server sends it
// and public/sw.js shows it
const PUBLIC_KEY = process.env.EXPO_PUBLIC_VAPID_KEY;
const DAILY_KEY = "@habit_reminder_enabled";
const DAILY_TIME_KEY = "@habit_reminder_time";
export const TIMER_ID = "timer";
export const DEFAULT_TIME = "20:00";

export const canRemind =
    !!PUBLIC_KEY && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
// the iPhone can do it only from the Home Screen. Other browsers don't have "standalone"
export const needsHomeScreen = !!PUBLIC_KEY && !canRemind && navigator.standalone === false;

const isAllowed = () => canRemind && Notification.permission === "granted";

async function sendSubscription() {
    await navigator.serviceWorker.register("/sw.js");
    const { pushManager } = await navigator.serviceWorker.ready;
    const subscription = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: PUBLIC_KEY });
    const { endpoint, keys } = subscription.toJSON();
    const { on, time } = await getDailyReminder();
    await api.put("/push-subscription", {
        endpoint,
        keys,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        daily_time: on ? time : null,
    });
}

// one after another, so an old request can't finish after a newer one. Returns false when it fails
let queue = Promise.resolve();

function saveSubscription() {
    queue = queue.then(sendSubscription).then(
        () => true,
        (error) => {
            console.log("Reminder error:", error.response?.data || error.message);
            return false;
        }
    );
    return queue;
}

function showSaveError() {
    showAlert("Couldn't save. Check your connection.");
    return false;
}

// call this only when the user turns a reminder on. Nothing can wait before the question, or iOS refuses it
export async function askForPermission() {
    if ((await Notification.requestPermission()) !== "granted") {
        showAlert("Allow notifications for Habit in your settings.");
        return false;
    }
    return (await saveSubscription()) || showSaveError();
}

export async function getDailyReminder() {
    const on = isAllowed() && (await AsyncStorage.getItem(DAILY_KEY)) === "true";
    const time = (await AsyncStorage.getItem(DAILY_TIME_KEY)) || DEFAULT_TIME;
    return { on, time };
}

// puts the old value back when the server doesn't get the new one
async function saveSetting(key, value) {
    const old = await AsyncStorage.getItem(key);
    await AsyncStorage.setItem(key, value);
    if (await saveSubscription()) return true;
    await AsyncStorage.setItem(key, old || "");
    return showSaveError();
}

export const setDailyReminder = (on) => saveSetting(DAILY_KEY, String(on));

export const setDailyTime = (time) => saveSetting(DAILY_TIME_KEY, time);

// the next account in this browser starts without the reminder of the old one
export const clearDailyReminder = () => AsyncStorage.multiRemove([DAILY_KEY, DAILY_TIME_KEY]);

// the server knows the habits, it only needs this browser
export function syncReminders() {
    if (isAllowed()) return saveSubscription();
}

// after log out. The server deletes this browser together with the login
export async function cancelAllReminders() {
    if (!canRemind) return;
    try {
        const registration = await navigator.serviceWorker.getRegistration();
        const subscription = await registration?.pushManager.getSubscription();
        await subscription?.unsubscribe();
    } catch (error) {
        console.log("Reminder error:", error.message);
    }
}

// the end of a timer is only in the app
export function scheduleTimerNotification() {}

export function cancelTimerNotification() {}

export const wasOpenedFromReminder = () => false;
