import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { colors } from "../../src/theme";
import Screen from "../../src/components/Screen";
import Heatmap from "../../src/components/Heatmap";
import { useHabits, isToday } from "../../src/context/HabitContext";

export default function Detail() {
    const { id } = useLocalSearchParams();
    const { habits, completeHabit } = useHabits();

    const h = habits.find(
        habit => habit.id.toString() === id
    );

    if (!h) return null;

    const done = h.completions?.some(
        completion =>
            isToday(completion.date) &&
            completion.completed
    );

    const completedDays =
        h.completions?.filter(
            c => c.completed
        ).length || 0;

    const totalDays =
        h.completions?.length || 0;

    const successRate = totalDays
        ? Math.round(
            (completedDays / totalDays) * 100
        )
        : 0;

    const formattedDate = h.created_at
        ? new Date(
            h.created_at
        ).toLocaleDateString(
            "en-GB",
            {
                day: "numeric",
                month: "short",
                year: "numeric",
            }
        )
        : "-";

    return (
        <Screen>
            <ScrollView>
                <View style={s.nav}>
                    <Pressable
                        onPress={() => router.back()}
                    >
                        <Text style={s.back}>
                            <Text style={s.backText}>
                                ‹
                            </Text>
                            {" "}
                            Habits
                        </Text>
                    </Pressable>
                </View>

                <View style={s.hero}>
                    <Text style={s.emoji}>
                        {h.emoji}
                    </Text>

                    <Text style={s.name}>
                        {h.name}
                    </Text>

                    {h.start_time && h.end_time && (
                        <Text style={s.time}>
                            {h.start_time} → {h.end_time}
                        </Text>
                    )}

                    <Text style={s.sub}>
                        {completedDays} day current streak
                    </Text>

                    <Pressable
                        style={[
                            s.button,
                            done && s.completed,
                        ]}
                        onPress={() =>
                            completeHabit(h.id)
                        }
                    >
                        <Text style={s.buttonText}>
                            {done
                                ? "Completed today ✓"
                                : "Complete today"}
                        </Text>
                    </Pressable>
                </View>

                <View style={s.stats}>
                    <Box
                        n={h.streak}
                        t="Current streak"
                    />

                    <Box
                        n={`${successRate}%`}
                        t="Success rate"
                    />

                    <Box
                        n={formattedDate}
                        t="Started"
                    />
                </View>

                <View style={s.section}>
                    <Text style={s.sectionTitle}>
                        30-day activity
                    </Text>

                    <View style={s.map}>
                        <Heatmap
                            history={
                                Object.fromEntries(
                                    (h.completions || [])
                                        .map(c => [
                                            c.date,
                                            c.completed,
                                        ])
                                )
                            }
                        />
                    </View>
                </View>
            </ScrollView>
        </Screen>
    );
}

function Box({ n, t }) {
    return (
        <View style={s.box}>
            <Text style={s.num}>
                {n}
            </Text>

            <Text style={s.boxText}>
                {t}
            </Text>
        </View>
    );
}

const s = StyleSheet.create({
    nav: {
        padding: 20,
    },

    backText: {
        color: colors.accent,
        fontSize: 20,
        fontWeight: "700",
    },

    back: {
        color: colors.accent,
        fontSize: 18,
    },

    hero: {
        alignItems: "center",
        paddingVertical: 18,
        paddingHorizontal: 20,
    },

    emoji: {
        fontSize: 70,
    },

    name: {
        color: colors.text,
        fontSize: 30,
        fontWeight: "800",
        marginTop: 12,
    },

    time: {
        color: colors.accent,
        fontSize: 14,
        fontWeight: "700",
        marginTop: 6,
    },

    sub: {
        color: colors.muted,
        marginTop: 5,
    },

    button: {
        marginTop: 24,
        backgroundColor: colors.accent,
        borderRadius: 16,
        paddingVertical: 15,
        paddingHorizontal: 40,
    },

    completed: {
        backgroundColor: colors.green,
    },

    buttonText: {
        color: "#fff",
        fontWeight: "800",
        fontSize: 16,
    },

    stats: {
        flexDirection: "row",
        padding: 20,
        gap: 9,
    },

    box: {
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 12,
    },

    num: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "800",
    },

    boxText: {
        color: colors.muted,
        fontSize: 10,
        marginTop: 3,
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

    map: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 18,
    },
});