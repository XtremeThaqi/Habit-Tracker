import { useMemo } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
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

    // Calculate data for the Weekly Progress Chart
    const weeklyData = useMemo(() => {
        const data = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().slice(0, 10);
            const label = d.toLocaleDateString('en-US', { weekday: 'short' });
            
            let count = 0;
            habits.forEach(h => {
                if ((h.completions || []).some(c => c.date.startsWith(dateStr) && c.completed)) {
                    count++;
                }
            });
            data.push({ label, count, dateStr });
        }
        return data;
    }, [habits]);

    const maxCount = Math.max(...weeklyData.map(d => d.count), 1);

    const getHistory = (habit) => {
        return Object.fromEntries(
            (habit.completions || []).map(c => [
                c.date.slice(0, 10),
                c.completed
            ])
        );
    };

    return (
        <Screen style={s.listContainer}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.scroll}
            >
                <View style={s.head}>
                    <Text style={s.title}>
                        Statistics
                    </Text>
                </View>

                {/* Stat Cards Grid */}
                <View style={s.grid}>
                    <Stat n={`${doneToday}/${habits.length}`} t="Today" />
                    <Stat n={streak} t="Current streak" />
                    <Stat n={longest} t="Best streak" />
                    <Stat n={total} t="Completions" />
                </View>

                {/* --- PREMIUM WEEKLY BAR CHART --- */}
                <View style={s.chartSection}>
                    <Text style={s.sectionTitle}>Weekly Progress</Text>
                    <View style={s.chartCard}>
                        <View style={s.barContainer}>
                            {weeklyData.map((item, index) => {
                                const heightPercentage = (item.count / maxCount) * 100;
                                const isToday = item.dateStr === today();
                                return (
                                    <View key={index} style={s.barWrapper}>
                                        <View style={s.barTrack}>
                                            {item.count > 0 ? (
                                                <LinearGradient
                                                    colors={isToday ? ['#FF9F0A', '#FFB340'] : ['#0A84FF', '#5AC8FA']}
                                                    start={{ x: 0, y: 1 }}
                                                    end={{ x: 0, y: 0 }}
                                                    style={[s.barFill, { height: `${heightPercentage}%` }]}
                                                />
                                            ) : null}
                                        </View>
                                        <Text style={[s.barLabel, isToday && s.barLabelToday]}>
                                            {item.label}
                                        </Text>
                                        <Text style={[s.barValue, isToday && s.barValueToday]}>
                                            {item.count}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                </View>
                {/* ---------------------------- */}

                {/* Last 30 Days Heatmap */}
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
        paddingVertical: 10,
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

    /* --- NEW BAR CHART STYLES --- */
    chartSection: {
        paddingHorizontal: 20,
        marginTop: 20,
    },

    chartCard: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 16,
    },

    barContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 120,
        paddingVertical: 10,
    },

    barWrapper: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: '100%',
    },

    barTrack: {
        width: 18,
        height: '100%',
        borderRadius: 12,
        backgroundColor: colors.borderSoft,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },

    barFill: {
        width: '100%',
        borderRadius: 12,
        minHeight: 2,
    },

    barLabel: {
        color: colors.muted,
        fontSize: 10,
        fontWeight: "700",
        marginTop: 8,
    },

    barLabelToday: {
        color: colors.orange,
    },

    barValue: {
        color: colors.muted,
        fontSize: 10,
        fontWeight: "700",
        marginTop: 2,
    },

    barValueToday: {
        color: colors.text,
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

    listContainer: {
        paddingBottom: 52,
    },
});