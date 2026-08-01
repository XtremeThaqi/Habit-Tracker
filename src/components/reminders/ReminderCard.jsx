import { View, Text, StyleSheet, Switch } from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors } from "../../theme";
import { requestNotificationPermission, scheduleHabitReminder, removeReminder } from "../../utils/notifications";

const REMINDER_STORAGE_KEY = "@habit_reminder_enabled";

export default function ReminderCard() {
    const [enabled, setEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const reminderHour = 20;
    const reminderMinute = 0;

    useEffect(() => {
        const loadPreference = async () => {
            try {
                const saved = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);
                const isEnabled = saved === null ? true : saved === "true";
                setEnabled(isEnabled);

                if (isEnabled) {
                    const allowed = await requestNotificationPermission();
                    if (allowed) {
                        await scheduleHabitReminder(reminderHour, reminderMinute);
                    }
                } else {
                    await removeReminder();
                }
            } catch (error) {
                console.error("Failed to load reminder preference:", error);
            } finally {
                setLoading(false);
            }
        };
        loadPreference();
    }, []);

    const toggleReminder = async (value) => {
        setEnabled(value);
        try {
            await AsyncStorage.setItem(REMINDER_STORAGE_KEY, String(value));

            if (value) {
                const allowed = await requestNotificationPermission();
                if (allowed) {
                    await scheduleHabitReminder(reminderHour, reminderMinute);
                } else {
                    setEnabled(false);
                    await AsyncStorage.setItem(REMINDER_STORAGE_KEY, "false");
                }
            } else {
                await removeReminder();
            }
        } catch (error) {
            console.error("Failed to save reminder preference:", error);
        }
    };

    if (loading) {
        return (
            <View style={styles.card}>
                <Text style={styles.title}>Loading...</Text>
            </View>
        );
    }

    return (
        <View style={styles.card}>
            <View style={styles.row}>
                <View>
                    <Text style={styles.title}>
                        Daily reminder
                    </Text>
                    <Text style={styles.sub}>
                        Get reminded to complete habits
                    </Text>
                </View>

                <Switch
                    value={enabled}
                    onValueChange={toggleReminder}
                    trackColor={{
                        false: "#333",
                        true: colors.greenGlow,
                    }}
                    thumbColor="#fff"
                />
            </View>
            
            <View style={[styles.timeBox, !enabled && styles.timeBoxDisabled]}>
                <Text style={[styles.time, !enabled && styles.timeDisabled]}>
                    {enabled ? "8:00 PM" : "--:--"}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 16,
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    title: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "800",
    },

    sub: {
        color: colors.muted,
        marginTop: 4,
    },

    timeBox: {
        marginTop: 16,
        backgroundColor: colors.cardSecondary,
        padding: 14,
        borderRadius: 16,
        alignItems: "center",
    },

    time: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "900",
    },

    timeDisabled: {
        color: colors.muted,
    },
});