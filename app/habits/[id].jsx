import { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useHabits } from "../../src/context/HabitContext";
import { colors } from "../../src/theme";
import Screen from "../../src/components/Screen";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function HabitDetails() {
    const { id } = useLocalSearchParams();
    const { habits, resetHabit, setAchievementPopup } = useHabits();
    const [calendarDate, setCalendarDate] = useState(new Date());

    const habit = habits.find(h => h.id.toString() === id);

    const completedDays = useMemo(() => {
        return new Set(
            (habit?.completions || [])
                .filter(c => c.completed !== false)
                .map(c => c.date.slice(0, 10))
        );
    }, [habit]);

    const rawCount = habit?.total ?? completedDays.size;
    const todayStr = new Date().toISOString().slice(0, 10);

    const completedCount = completedDays.has(todayStr) ? Math.max(1, rawCount) : rawCount;
    let accuracy = 0;

    // type-specific quick stats from backend-shaped habit resource
    const currentProgress = habit?.current_progress ?? null;
    const remainingAmount = habit?.remaining_amount ?? null;

    if (completedCount > 0 && completedDays.size > 0) {
        const sortedDates = Array.from(completedDays).sort();
        const latestDate = sortedDates[sortedDates.length - 1];

        let streakStartStr = latestDate;
        let checkDate = new Date(latestDate);
        checkDate.setDate(checkDate.getDate() - 1);

        while (completedDays.has(checkDate.toISOString().slice(0, 10))) {
            streakStartStr = checkDate.toISOString().slice(0, 10);
            checkDate.setDate(checkDate.getDate() - 1);
        }

        let totalDaysInStreak = 0;
        let missedDays = 0;
        let dayIterator = new Date(streakStartStr);
        const endDate = new Date(latestDate);

        while (dayIterator.toISOString().slice(0, 10) <= endDate.toISOString().slice(0, 10)) {
            const dateStr = dayIterator.toISOString().slice(0, 10);
            totalDaysInStreak++;
            if (!completedDays.has(dateStr)) missedDays++;
            dayIterator.setDate(dayIterator.getDate() + 1);
        }
        accuracy = totalDaysInStreak > 0 ? Math.round(((totalDaysInStreak - missedDays) / totalDaysInStreak) * 100) : 0;
    }

    // --- THE SLIDING 5-MILESTONE TIMELINE ---
    const milestones = useMemo(() => {
        if (completedCount === 0) return [1, 7, 14, 30, 45];

        // Calculate which 45-day block we are in
        const blockIndex = Math.floor((completedCount - 1) / 45);
        const blockBase = blockIndex * 45;

        // 5 evenly spaced milestones inside the block
        return [
            blockBase + 1,      // Start of block
            blockBase + 10,     // ~22% into block
            blockBase + 20,     // ~44% into block
            blockBase + 30,     // ~66% into block
            blockBase + 45,     // End of block (goal)
        ];
    }, [completedCount]);

    // --- ACHIEVEMENT POPUP ON EVERY 45th DAY ---
    useEffect(() => {
        if (completedCount > 0 && completedCount % 45 === 0) {
            const milestone = completedCount;
            setAchievementPopup([
                "🏅",
                `${milestone}-Day Streak!`,
                `You've reached ${milestone} days in a row! Incredible dedication.`,
                milestone,
            ]);
        }
    }, [completedCount]);

    const calendar = useMemo(() => {
        const year = calendarDate.getFullYear();
        const month = calendarDate.getMonth();
        const first = new Date(year, month, 1);
        const last = new Date(year, month + 1, 0);
        let offset = first.getDay();
        offset = offset === 0 ? 6 : offset - 1;
        const days = [];
        for (let i = 0; i < offset; i++) days.push(null);
        for (let i = 1; i <= last.getDate(); i++) days.push(i);
        return { year, month, days };
    }, [calendarDate]);

    const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const canGoNext = calendarDate < currentMonthStart;

    const changeMonth = (amount) => {
        const next = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + amount, 1);
        if (next > currentMonthStart) return;
        setCalendarDate(next);
    };

    const reset = () => {
        Alert.alert(
            "Reset Habit",
            "This action cannot be undone. All completed days and progress will be removed.",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Reset", style: "destructive", onPress: () => resetHabit(habit.id) },
            ]
        );
    };

    const accuracyColor = accuracy >= 90 ? colors.green : accuracy >= 50 ? colors.orange : colors.danger;
    if (!habit) return (
        <Screen>
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator />
            </View>
        </Screen>
    );

    return (
        <Screen>
            <View style={s.header}>
                <Pressable onPress={() => router.back()} style={s.backButton}>
                    <Ionicons name="chevron-back" color={colors.text} size={28} />
                </Pressable>
                <Pressable style={s.editButton} onPress={() => router.push(`/edit/${habit.id}`)}>
                    <Text style={s.editText}>Edit</Text>
                </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                <View style={s.hero}>
                    <Text style={s.emoji}>{habit.emoji || "⭐"}</Text>
                    <Text style={s.name}>{habit.name}</Text>

                    <LinearGradient
                        colors={['#140C08', '#3A2418', '#2A1D14', '#140C08']}
                        start={{ x: 1, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={s.streakBox}
                    >
                        <Ionicons name="flame" size={18} color={colors.orange} />
                        <Text style={s.streakText}> {completedCount} days</Text>
                    </LinearGradient>

                </View>

                <View style={s.timelineRow}>
                    {milestones.map((day, index) => {
                        const start = index === 0 ? 0 : milestones[index - 1];
                        const progress = Math.max(0, Math.min(1, (completedCount - start) / (day - start)));
                        const reached = completedCount >= day;

                        return (
                            <View key={day} style={s.stepContainer}>
                                {index > 0 && (
                                    <View style={s.lineSegment}>
                                        <View
                                            style={[
                                                s.lineSegmentFill,
                                                { width: `${progress * 100}%` }
                                            ]}
                                        />
                                    </View>
                                )}
                                <View style={s.dotWrapper}>
                                    <View style={[s.circle, reached && s.circleDone]} />
                                </View>

                                <Text style={s.dayLabel}>Day {day}</Text>
                            </View>
                        );
                    })}
                </View>

                <View style={s.accuracy}>
                    <View style={s.accuracyLeft}>
                        <View style={s.iconContainer}>
                            <Ionicons name="stats-chart" size={24} color={colors.text} />
                        </View>
                        <Text style={s.accuracyTitle}>Accuracy</Text>
                    </View>

                    {accuracy === 100 ? (
                        <LinearGradient
                            colors={['#0E2E1A', '#1F5A33', '#16512A', '#0B2A15']}
                            start={{ x: 1, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={s.accuracyValue}
                        >
                            <Text style={s.accuracyText}>{accuracy}%</Text>
                        </LinearGradient>
                    ) : (
                        <View style={[s.accuracyValue, { backgroundColor: accuracyColor }]}>
                            <Text style={s.accuracyText}>{accuracy}%</Text>
                        </View>
                    )}
                </View>

                <View style={s.calendar}>
                    <View style={s.monthHeader}>
                        <Text style={s.month}>{months[calendar.month]} {calendar.year}</Text>
                        <View style={s.arrows}>
                            <Pressable onPress={() => changeMonth(-1)}>
                                <Text style={s.arrow}>‹</Text>
                            </Pressable>
                            <Pressable onPress={() => changeMonth(1)} disabled={!canGoNext}>
                                <Text style={[s.arrow, !canGoNext && s.disabledArrow]}>›</Text>
                            </Pressable>
                        </View>
                    </View>
                    <View style={s.week}>
                        {weekdays.map(day => <Text key={day} style={s.weekDay}>{day}</Text>)}
                    </View>
                    <View style={s.grid}>
                        {calendar.days.map((day, index) => {
                            if (!day) return <View key={index} style={s.cell} />;
                            const date = `${calendar.year}-${String(calendar.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                            const completed = completedDays.has(date);
                            const isCurrent = calendarDate.getFullYear() === new Date().getFullYear() && calendarDate.getMonth() === new Date().getMonth() && day === new Date().getDate();
                            return (
                                <View key={index} style={s.cell}>
                                    <View style={[s.date, completed && s.completedDate, isCurrent && !completed && s.currentDate]}>
                                        <Text style={[s.dateText, completed && s.completedText, isCurrent && !completed && s.currentText]}>{day}</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>

                <View style={s.resetWrapper}>
                    <Pressable style={s.resetButton} onPress={reset}>
                        <Ionicons name="refresh-outline" size={20} color={colors.text} />
                        <Text style={s.resetText}>Reset Habit</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </Screen>
    );
}

const s = StyleSheet.create({
    header: {
        height: 55,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    backButton: {
        alignItems: "center",
        justifyContent: "center",
        width: 46,
        height: 46,
        borderRadius: 100,
        borderColor: colors.border,
        borderWidth: 1,
        backgroundColor: colors.card,
    },

    editButton: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
    },

    editText: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "600",
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: 70,
    },

    hero: {
        alignItems: "center",
        marginTop: 30,
    },

    emoji: {
        fontSize: 50,
        marginBottom: 4,
    },

    name: {
        color: colors.text,
        fontSize: 32,
        fontWeight: "800",
    },

    streakBox: {
        marginTop: 5,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
    },

    streakText: {
        color: colors.text,
        fontSize: 13,
        fontWeight: "700",
    },

    metaRow: {
        marginTop: 12,
        backgroundColor: colors.card,
        padding: 12,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    metaLabel: {
        color: colors.muted,
        fontSize: 12,
        fontWeight: '700',
    },

    metaValue: {
        color: colors.text,
        fontWeight: '800',
        marginLeft: 8,
    },

    metaValueSmall: {
        color: colors.muted,
        marginLeft: 'auto',
        fontWeight: '700',
    },

    timelineRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 30,
    },

    stepContainer: {
        flex: 1,
        alignItems: 'center',
        position: 'relative',
    },

    lineSegment: {
        position: 'absolute',
        top: 8,
        left: '-50%',
        right: '50%',
        height: 2,
        backgroundColor: colors.borderSoft,
        zIndex: 1,
    },

    lineSegmentFill: {
        height: '100%',
        backgroundColor: colors.orange,
    },

    dotWrapper: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: colors.card,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
    },

    circle: {
        width: 16,
        height: 16,
        borderRadius: 100,
        backgroundColor: colors.borderSoft,
    },

    circleDone: {
        backgroundColor: colors.orange,
        shadowColor: colors.orange,
        shadowOpacity: 0.8,
        shadowRadius: 10,
        elevation: 8,
    },

    dayLabel: {
        marginTop: 12,
        fontSize: 11,
        fontWeight: "700",
        color: colors.muted,
        textAlign: "center",
    },

    accuracy: {
        marginTop: 30,
        padding: 20,
        borderRadius: 26,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    accuracyLeft: {
        flexDirection: "row",
        alignItems: "center",
    },

    iconContainer: {
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },

    accuracyTitle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: "700",
    },

    accuracyValue: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 16,
    },

    accuracyText: {
        color: colors.text,
        fontSize: 14,
        fontWeight: "700",
    },

    calendar: {
        marginTop: 20,
        padding: 20,
        borderRadius: 26,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    monthHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    month: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "700",
    },

    arrows: {
        flexDirection: "row",
        gap: 20,
    },

    arrow: {
        color: colors.text,
        fontSize: 38,
        lineHeight: 38,
    },

    disabledArrow: {
        opacity: 0.3,
    },

    week: {
        marginTop: 16,
        flexDirection: "row",
    },

    weekDay: {
        flex: 1,
        textAlign: "center",
        color: colors.muted,
        fontSize: 14,
        fontWeight: "800",
    },

    grid: {
        marginTop: 10,
        flexDirection: "row",
        flexWrap: "wrap",
    },

    cell: {
        width: "14.28%",
        height: 50,
        alignItems: "center",
        justifyContent: "center",
    },

    date: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: "center",
        alignItems: "center",
    },

    completedDate: {
        backgroundColor: colors.orangeSoft,
    },

    currentDate: {
        borderWidth: 1,
        borderColor: colors.orange,
    },

    dateText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "300"
    },

    completedText: {
        color: colors.orange,
        fontWeight: "800",
    },

    resetWrapper: {
        marginTop: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },

    resetButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 100,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    resetText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
    },
});
// hi.