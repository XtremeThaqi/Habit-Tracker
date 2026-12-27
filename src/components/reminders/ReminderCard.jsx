import { View, Text, StyleSheet, Switch } from "react-native";
import { useState, useEffect } from "react";
import { colors } from "../../theme";
import { DAILY_TIME, askForPermission, isDailyReminderOn, setDailyReminder } from "../../utils/notifications";

export default function ReminderCard() {
    const [enabled, setEnabled] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        isDailyReminderOn().then((on) => {
            setEnabled(on);
            setLoading(false);
        });
    }, []);

    const toggleReminder = async (value) => {
        setEnabled(value);
        if (value && !(await askForPermission())) {
            setEnabled(false);
            return;
        }
        await setDailyReminder(value);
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
                    style={styles.switch}
                />
            </View>
            
            <View style={[styles.timeBox, !enabled && styles.timeBoxDisabled]}>
                <Text style={[styles.time, !enabled && styles.timeDisabled]}>
                    {enabled ? DAILY_TIME : "--:--"}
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

    // iOS puts a Switch at the top without this
    switch: {
        alignSelf: "center",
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