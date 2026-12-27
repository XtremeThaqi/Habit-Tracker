import { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Screen from "../../src/components/Screen";
import RoundButton from "../../src/components/RoundButton";
import BottomButton from "../../src/components/BottomButton";
import HabitMissing from "../../src/components/HabitMissing";
import { useHabits } from "../../src/context/HabitContext";
import { formatDate, getBestStreak, isCompletedOnDate, milestones, months, today, weekdays } from "../../src/utils/dates";
import { colors } from "../../src/theme";

function Stat({ value, label }) {
    return (
        <View style={s.stat}>
            <Text style={s.statValue}>{value}</Text>
            <Text style={s.statLabel}>{label}</Text>
        </View>
    );
}

function NextMilestone({ streak }) {
    const next = milestones.find((days) => days > streak);
    if (!next) return null;
    const left = next - streak;

    return (
        <View style={s.card}>
            <View style={s.nextRow}>
                <Text style={s.nextTitle}>Next: {next} days</Text>
                <Text style={s.nextLeft}>{left === 1 ? "1 day left" : `${left} days left`}</Text>
            </View>
            <View style={s.bar}>
                <View style={[s.barFill, { width: `${(streak / next) * 100}%` }]} />
            </View>
        </View>
    );
}

function Calendar({ completions }) {
    const now = new Date();
    const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
    const year = month.getFullYear();
    const isThisMonth = year === now.getFullYear() && month.getMonth() === now.getMonth();

    const doneDays = new Set(completions.filter((c) => c.completed).map((c) => formatDate(c.date)));
    const emptyCells = (month.getDay() + 6) % 7; // Monday first
    const dayCount = new Date(year, month.getMonth() + 1, 0).getDate();

    const changeMonth = (amount) => setMonth(new Date(year, month.getMonth() + amount, 1));

    return (
        <View style={s.card}>
            <View style={s.monthRow}>
                <Text style={s.month}>{months[month.getMonth()]} {year}</Text>
                <Pressable style={s.arrow} onPress={() => changeMonth(-1)} accessibilityRole="button" accessibilityLabel="Month before">
                    <Ionicons name="chevron-back" size={22} color={colors.text} />
                </Pressable>
                <Pressable
                    style={s.arrow}
                    onPress={() => changeMonth(1)}
                    disabled={isThisMonth}
                    accessibilityRole="button"
                    accessibilityLabel="Next month"
                >
                    <Ionicons name="chevron-forward" size={22} color={isThisMonth ? colors.ring : colors.text} />
                </Pressable>
            </View>

            <View style={s.grid}>
                {weekdays.map((day) => (
                    <Text key={day} style={s.weekday}>{day[0]}</Text>
                ))}
                {Array.from({ length: emptyCells }, (_, i) => (
                    <View key={`empty-${i}`} style={s.cell} />
                ))}
                {Array.from({ length: dayCount }, (_, i) => {
                    const date = formatDate(new Date(year, month.getMonth(), i + 1));
                    const done = doneDays.has(date);
                    const isToday = date === today();
                    return (
                        <View key={date} style={s.cell}>
                            <View style={[s.day, done && s.dayDone, isToday && s.dayToday, isToday && done && s.dayTodayDone]}>
                                <Text
                                    style={[
                                        s.dayText,
                                        date > today() && s.dayTextFuture,
                                        done && s.dayTextDone,
                                        isToday && done && s.dayTextTodayDone,
                                    ]}
                                >
                                    {i + 1}
                                </Text>
                            </View>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}

export default function HabitDetails() {
    const { id } = useLocalSearchParams();
    const { habits, completeHabit } = useHabits();
    const habit = habits.find((h) => h.id.toString() === id);

    if (!habit) return <HabitMissing />;

    const done = isCompletedOnDate(habit, today());

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace("/(tabs)");
    };

    return (
        <Screen>
            <View style={s.header}>
                <RoundButton icon="chevron-back" label="Back" onPress={goBack} />
                <RoundButton icon="pencil" label="Edit habit" onPress={() => router.push(`/edit/${habit.id}`)} />
            </View>

            <View style={s.body}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <View style={s.hero}>
                        <MaterialCommunityIcons name={habit.emoji || "star-outline"} size={40} color={colors.orange} />
                        <Text style={s.name} numberOfLines={2}>{habit.name}</Text>
                    </View>

                    <View style={[s.card, s.stats]}>
                        <Stat value={habit.streak} label="Current streak" />
                        <Stat value={getBestStreak(habit)} label="Best streak" />
                        <Stat value={`${habit.completion_percentage}%`} label="Last 30 days" />
                    </View>

                    <NextMilestone streak={habit.streak} />
                    <Calendar completions={habit.completions || []} />
                </ScrollView>

                <BottomButton
                    title={done ? "Done today. Undo" : "Mark today as done"}
                    dark={done}
                    onPress={() => completeHabit(habit.id)}
                />
            </View>
        </Screen>
    );
}

const s = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 10,
    },

    body: {
        flex: 1,
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },

    hero: {
        alignItems: "center",
        marginBottom: 20,
    },

    name: {
        color: colors.text,
        fontSize: 28,
        fontWeight: "800",
        textAlign: "center",
        marginTop: 8,
    },

    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        marginBottom: 12,
    },

    stats: {
        flexDirection: "row",
        paddingHorizontal: 8,
    },

    stat: {
        flex: 1,
        alignItems: "center",
    },

    statValue: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "800",
    },

    statLabel: {
        color: colors.muted,
        fontSize: 13,
        marginTop: 2,
    },

    nextRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    nextTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
    },

    nextLeft: {
        color: colors.muted,
        fontSize: 13,
    },

    bar: {
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.track,
        marginTop: 12,
        overflow: "hidden",
    },

    barFill: {
        height: "100%",
        borderRadius: 4,
        backgroundColor: colors.orange,
    },

    monthRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },

    month: {
        flex: 1,
        color: colors.text,
        fontSize: 17,
        fontWeight: "700",
    },

    arrow: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
    },

    weekday: {
        width: "14.28%",
        color: colors.muted,
        fontSize: 12,
        fontWeight: "600",
        textAlign: "center",
        marginBottom: 6,
    },

    cell: {
        width: "14.28%",
        height: 40,
        alignItems: "center",
        justifyContent: "center",
    },

    day: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
    },

    dayDone: {
        backgroundColor: colors.orangeSoft,
    },

    dayToday: {
        borderWidth: 2,
        borderColor: colors.orange,
    },

    dayTodayDone: {
        backgroundColor: colors.orange,
    },

    dayText: {
        color: colors.text,
        fontSize: 15,
        fontWeight: "600",
    },

    dayTextFuture: {
        color: colors.ring,
    },

    dayTextDone: {
        color: colors.orange,
    },

    dayTextTodayDone: {
        color: colors.onOrange,
    },
});
