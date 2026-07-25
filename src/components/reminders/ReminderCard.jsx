import { View, Text, StyleSheet, Switch } from "react-native";
import { useState } from "react";
import { colors } from "../../theme";
import { requestNotificationPermission, scheduleHabitReminder, removeReminder } from "../../utils/notifications";

export default function ReminderCard() {
    const [enabled, setEnabled] = useState(true);
    const reminderHour = 20;
    const reminderMinute = 0;

    const toggleReminder = async (value) => {
        setEnabled(value);

        if (value) {
            const allowed = await requestNotificationPermission();
            if (allowed) {
                await scheduleHabitReminder(
                    reminderHour,
                    reminderMinute
                );
            }
            else {
                setEnabled(false);
            }
        }
        else {
            await removeReminder();
        }
    };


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
                        true: colors.accent,
                    }}
                    thumbColor="#fff"
                />
            </View>

            {
                enabled && (
                    <View style={styles.timeBox}>
                        <Text style={styles.time}>
                            8:00 PM
                        </Text>
                    </View>
                )
            }
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 18,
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
        marginTop: 15,
        backgroundColor: "#222",
        padding: 14,
        borderRadius: 16,
        alignItems: "center",
    },

    time: {
        color: colors.accent,
        fontSize: 17,
        fontWeight: "900",
    },
});