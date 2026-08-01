import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme";

export default function UnifiedHeatmap({ habits }) {
    const days = Array.from({ length: 30 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (29 - i));
        return d;
    });

    const formatDate = (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    };

    const getHistoryMap = (habit) => {
        const map = {};
        (habit.completions || []).forEach((c) => {
            map[c.date.slice(0, 10)] = c.completed;
        });
        return map;
    };

    let totalCompleted = 0;
    let totalPossible = 0;
    habits.forEach((h) => {
        const historyMap = getHistoryMap(h);
        days.forEach((day) => {
            totalPossible++;
            if (historyMap[formatDate(day)]) totalCompleted++;
        });
    });

    return (
        <View style={s.card}>
            <View style={s.gridContainer}>
                {habits.map((habit) => {
                    const historyMap = getHistoryMap(habit);
                    const iconName = habit.emoji || habit.icon || "star-outline";

                    return (
                        <View key={habit.id} style={s.row}>
                            <View style={s.labelContainer}>
                                <MaterialCommunityIcons
                                    name={iconName}
                                    size={22}
                                    color={colors.text}
                                />
                                <Text style={s.habitName} numberOfLines={1}>
                                    {habit.name}
                                </Text>
                            </View>

                            <View style={s.dotsRow}>
                                {days.map((day) => {
                                    const key = formatDate(day);
                                    const completed = !!historyMap[key];
                                    return (
                                        <View
                                            key={key}
                                            style={[
                                                s.dot,
                                                completed && s.completedDot,
                                            ]}
                                        />
                                    );
                                })}
                            </View>
                        </View>
                    );
                })}
            </View>

            <Text style={s.summary}>
                Total: {totalCompleted} / {totalPossible} completed
            </Text>
        </View>
    );
}

const s = StyleSheet.create({
    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 15,
        borderWidth: 1,
        borderColor: colors.border,
    },

    gridContainer: {
        flexDirection: "column",
        gap: 20,
    },

    row: {
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 5,
        width: "100%",
    },

    labelContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        width: "100%",
    },

    habitName: {
        color: colors.text,
        fontSize: 15,
        fontWeight: "600",
        flexShrink: 1,
    },

    dotsRow: {
        flexDirection: "row",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 5,
        width: "320",
    },

    dot: {
        width: 25,
        height: 24,
        borderRadius: 5,
        backgroundColor: colors.card2,
    },

    completedDot: {
        backgroundColor: colors.orange,
    },

    summary: {
        color: colors.muted,
        fontSize: 13,
        marginTop: 14,
        textAlign: "center",
    },
});