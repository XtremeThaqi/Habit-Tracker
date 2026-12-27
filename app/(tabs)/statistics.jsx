import { View, Text, ScrollView, StyleSheet } from "react-native";
import Screen from "../../src/components/Screen";
import PageState from "../../src/components/PageState";
import { useHabits } from "../../src/context/HabitContext";
import { formatDate, getBestStreak, getCurrentWeek, getLast30Days, today } from "../../src/utils/dates";
import { colors } from "../../src/theme";

const BAR_HEIGHT = 80;

function ThisWeek({ habits }) {
    const week = getCurrentWeek(habits);
    const done = week.reduce((sum, day) => sum + day.done, 0);
    const total = week.reduce((sum, day) => sum + day.total, 0);

    return (
        <View style={s.card}>
            <View style={s.row}>
                <Text style={s.cardTitle}>This week</Text>
                <Text style={s.muted}>{done} of {total} done</Text>
            </View>

            <View style={s.week}>
                {week.map((day) => {
                    const isToday = day.date === today();
                    const isFuture = day.date > today();
                    return (
                        <View key={day.date} style={s.day}>
                            <Text style={[s.count, isToday && s.today]}>{isFuture ? "" : day.done}</Text>
                            <View style={s.bar}>
                                {day.done > 0 && (
                                    <View style={[s.barFill, { height: (day.done / day.total) * BAR_HEIGHT }]} />
                                )}
                            </View>
                            <Text style={[s.letter, isToday && s.today]}>{day.label}</Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}

function HabitDays({ habit, days }) {
    const created = formatDate(habit.created_at);
    const doneDays = new Set(habit.completions?.filter((c) => c.completed).map((c) => c.date));

    return (
        <View style={s.habit}>
            <View style={s.row}>
                <Text style={s.habitName} numberOfLines={1}>{habit.name}</Text>
                <Text style={s.muted}>{habit.completion_percentage}%</Text>
            </View>
            <View style={s.blocks}>
                {days.map((day) => (
                    <View
                        key={day}
                        style={[s.block, day < created && s.blockBefore, doneDays.has(day) && s.blockDone]}
                    />
                ))}
            </View>
        </View>
    );
}

function SmallCard({ value, label }) {
    return (
        <View style={[s.card, s.smallCard]}>
            <Text style={s.value}>{value}</Text>
            <Text style={s.label}>{label}</Text>
        </View>
    );
}

export default function Statistics() {
    const { habits, loading, loadError, retryLoading } = useHabits();
    const days = getLast30Days();
    const best = Math.max(0, ...habits.map(getBestStreak));
    const total = habits.reduce((sum, habit) => sum + habit.total, 0);

    return (
        <Screen>
            <Text style={s.title}>Stats</Text>

            {habits.length === 0 ? (
                <PageState
                    loading={loading}
                    error={loadError}
                    onRetry={retryLoading}
                    emptyText="Your stats will show here after you add a habit."
                />
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <ThisWeek habits={habits} />

                    <View style={s.card}>
                        <Text style={s.cardTitle}>Last 30 days</Text>
                        {habits.map((habit) => (
                            <HabitDays key={habit.id} habit={habit} days={days} />
                        ))}
                    </View>

                    <View style={s.smallCards}>
                        <SmallCard value={best === 1 ? "1 day" : `${best} days`} label="Best streak" />
                        <SmallCard value={total} label="Total check-offs" />
                    </View>
                </ScrollView>
            )}
        </Screen>
    );
}

const s = StyleSheet.create({
    title: {
        color: colors.text,
        fontSize: 34,
        fontWeight: "800",
        lineHeight: 46,
        letterSpacing: -1,
        paddingHorizontal: 20,
        paddingVertical: 10,
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 4,
        paddingBottom: 110, // space for the floating tab bar
        gap: 12,
    },

    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    cardTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
    },

    muted: {
        color: colors.muted,
        fontSize: 14,
    },

    week: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 16,
    },

    day: {
        width: 32,
        alignItems: "center",
    },

    count: {
        height: 16, // future days have no number
        color: colors.muted,
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 6,
    },

    bar: {
        width: 24,
        height: BAR_HEIGHT,
        borderRadius: 6,
        justifyContent: "flex-end",
        backgroundColor: colors.cardSecondary,
    },

    barFill: {
        borderRadius: 6,
        backgroundColor: colors.orange,
    },

    letter: {
        color: colors.muted,
        fontSize: 12,
        fontWeight: "600",
        marginTop: 6,
    },

    today: {
        color: colors.text,
    },

    habit: {
        marginTop: 16,
    },

    habitName: {
        flex: 1,
        color: colors.text,
        fontSize: 14,
        fontWeight: "600",
        marginRight: 12,
    },

    blocks: {
        flexDirection: "row",
        gap: 3,
        marginTop: 7,
    },

    block: {
        flex: 1,
        height: 14,
        borderRadius: 2,
        backgroundColor: colors.barTrack,
    },

    // the habit didn't exist yet
    blockBefore: {
        backgroundColor: "#1A1A1D",
    },

    blockDone: {
        backgroundColor: colors.orange,
    },

    smallCards: {
        flexDirection: "row",
        gap: 12,
    },

    smallCard: {
        flex: 1,
        paddingVertical: 14,
    },

    value: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "700",
    },

    label: {
        color: colors.muted,
        fontSize: 13,
    },
});
