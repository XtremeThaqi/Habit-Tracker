import { AccessibilityInfo } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { today } from "./dates";
import { wasOpenedFromReminder } from "./notifications";

const OPENED_KEY = "@habit_opened"; // the last day the app was started

// what plays when the app starts: "full" for the first time today,
// "short" when Terminal starts again, or null
export async function getOpening(look, token) {
    if (!token) return null;
    try {
        const isFirst = (await AsyncStorage.getItem(OPENED_KEY)) !== today();
        if (isFirst) await AsyncStorage.setItem(OPENED_KEY, today());

        if (wasOpenedFromReminder() || (await AccessibilityInfo.isReduceMotionEnabled())) return null;
        if (isFirst) return "full";
        return look.name === "terminal" ? "short" : null;
    } catch (error) {
        console.log("Opening error:", error.message);
        return null;
    }
}
