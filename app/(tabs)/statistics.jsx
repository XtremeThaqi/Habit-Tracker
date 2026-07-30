import { View, Text, ScrollView, StyleSheet } from "react-native";
import Screen from "../../src/components/Screen";
import Heatmap from "../../src/components/Heatmap";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";
import { today } from "../../src/utils/date";

export default function Statistics() {
    const { habits } = useHabits();
    const total = habits.reduce(
        (sum, h) => sum + (h.total || 0),
        0
    );

    const doneToday = habits.filter(h =>
        h.completions?.some(
            c =>
                c.date.startsWith(today()) &&
                c.completed
        )
    ).length;

    const streak = Math.max(
        0,
        ...habits.map(
            h => h.streak || 0
        )
    );

    const longest = Math.max(
        0,
        ...habits.map(
            h => h.longest || h.streak || 0
        )
    );

    const getHistory = (habit) => {
        return Object.fromEntries(
            (habit.completions || []).map(c => [
                c.date.slice(0, 10),
                c.completed
            ])
        );

    };

    return (
        <Screen>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.scroll}
            >
                <View style={s.head}>
                    <Text style={s.kicker}>
                        YOUR PROGRESS
                    </Text>

                    <Text style={s.title}>
                        Statistics
                    </Text>
                </View>

                <View style={s.grid}>
                    <Stat
                        n={`${doneToday}/${habits.length}`}
                        t="Today"
                    />

                    <Stat
                        n={streak}
                        t="Current streak"
                    />

                    <Stat
                        n={longest}
                        t="Best streak"
                    />

                    <Stat
                        n={total}
                        t="Completions"
                    />
                </View>

                <View style={s.section}>
                    <Text style={s.sectionTitle}>
                        Last 30 days
                    </Text>

                    <View style={s.chart}>
                        {habits.length ? (
                            habits.map(h => (
                                <View
                                    key={h.id}
                                    style={s.row}
                                >
                                    <Text style={s.label}>
                                        {h.emoji} {h.name}
                                    </Text>

                                    <Heatmap
                                        history={
                                            getHistory(h)
                                        }
                                    />
                                </View>
                            ))
                        ) : (
                            <Text style={s.none}>
                                Your activity will appear here.
                            </Text>
                        )}
                    </View>
                </View>
            </ScrollView>
        </Screen>
    );
}

function Stat({ n, t }) {
    return (
        <View style={s.stat}>
            <Text style={s.number}>
                {n}
            </Text>

            <Text style={s.statText}>
                {t}
            </Text>
        </View>
    );
}

const s = StyleSheet.create({
    head: {
        padding: 20,
    },

    kicker: {
        color: colors.accent,
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1,
    },

    title: {
        color: colors.text,
        fontSize: 32,
        fontWeight: "800",
    },

    grid: {
        paddingHorizontal: 20,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },

    stat: {
        width: "48%",
        backgroundColor: colors.card,
        borderRadius: 18,
        padding: 16,
    },

    number: {
        color: colors.text,
        fontSize: 26,
        fontWeight: "800",
    },

    statText: {
        color: colors.muted,
        fontSize: 12,
    },

    section: {
        padding: 20,
    },

    sectionTitle: {
        color: colors.text,
        fontSize: 19,
        fontWeight: "700",
        marginBottom: 12,
    },

    chart: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 16,
    },

    row: {
        marginBottom: 18,
    },

    label: {
        color: colors.text,
        fontWeight: "600",
        marginBottom: 9,
    },

    none: {
        color: colors.muted,
        textAlign: "center",
        padding: 30,
    },

    scroll: {
        paddingBottom: 120,
    },
});