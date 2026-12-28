import { AccessibilityInfo } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { today } from "./dates";
import { wasOpenedFromReminder } from "./notifications";

const OPENED_KEY = "@habit_opened"; // the last day the app was started, or that somebody logged in

// what plays when a logged in user starts the app: "full" every time, but Terminal boots only the first time
// today and is "short" after that. Null after a tap on a reminder and with Reduce Motion
export async function getOpening(look, token) {
    if (!token) return null;
    try {
        const isFirst = (await AsyncStorage.getItem(OPENED_KEY)) !== today();
        if (isFirst) await AsyncStorage.setItem(OPENED_KEY, today());

        if (wasOpenedFromReminder() || (await AccessibilityInfo.isReduceMotionEnabled())) return null;
        return look.name === "terminal" && !isFirst ? "short" : "full";
    } catch (error) {
        console.log("Opening error:", error.message);
        return null;
    }
}

// after log in and register it is always the full one, only not with Reduce Motion
export async function getLoginOpening() {
    try {
        await AsyncStorage.setItem(OPENED_KEY, today());
        return (await AccessibilityInfo.isReduceMotionEnabled()) ? null : "full";
    } catch (error) {
        console.log("Opening error:", error.message);
        return null;
    }
}
