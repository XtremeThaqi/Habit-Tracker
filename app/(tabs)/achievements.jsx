import { useMemo } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import Screen from "../../src/components/Screen";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";
import { Ionicons } from "@expo/vector-icons";

import { awards } from "../../src/data/awards";

export default function Achievements() {
    const { habits } = useHabits();

    const max = Math.max(0, ...habits.map((h) => h.streak));
    const total = habits.reduce((a, h) => a + (h.total || 0), 0);

    const { unlockedCount, sortedAwards, nextUp } = useMemo(() => {
        const sorted = [...awards].sort((a, b) => {
            const aValue = a.type === "total" ? total : max;
            const bValue = b.type === "total" ? total : max;
            const aUnlocked = aValue >= a.goal;
            const bUnlocked = bValue >= b.goal;
            return aUnlocked - bUnlocked;
        });

        const unlocked = sorted.filter((item) => {
            const value = item.type === "total" ? total : max;
            return value >= item.goal;
        }).length;

        // Find the closest locked achievement (highest progress that isn't unlocked)
        const next = sorted
            .filter((item) => {
                const value = item.type === "total" ? total : max;
                return value < item.goal;
            })
            .sort((a, b) => {
                const aValue = a.type === "total" ? total : max;
                const bValue = b.type === "total" ? total : max;
                const aProgress = aValue / a.goal;
                const bProgress = bValue / b.goal;
                return bProgress - aProgress; // Highest progress first
            })[0];

        return { unlockedCount: unlocked, sortedAwards: sorted, nextUp: next };
    }, [habits, total, max]);

    return (
        <Screen style={s.listContainer}>
            <View style={s.head}>
                <Text style={s.title}>
                    Achievements
                </Text>

                {/* Only showing the Next Up badge now */}
                {nextUp && (
                    <View style={s.subHeader}>
                        <Text style={s.nextUp}>
                            Next: {nextUp.title} ({Math.min(nextUp.type === "total" ? total : max, nextUp.goal)}/{nextUp.goal})
                        </Text>
                    </View>
                )}
            </View>

            <FlatList
                data={sortedAwards}
                keyExtractor={(item) => item.id}
                contentContainerStyle={s.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                    const value = item.type === "total" ? total : max;
                    const unlocked = value >= item.goal;
                    const progress = item.goal > 0 ? Math.min(1, value / item.goal) : 0;

                    return (
                        <View
                            style={[
                                s.card,
                                unlocked && s.unlocked,
                            ]}
                        >
                            <Text
                                style={[
                                    s.emoji,
                                    !unlocked && s.locked,
                                ]}
                            >
                                {item.emoji}
                            </Text>

                            <View style={{ flex: 1 }}>
                                <Text style={[
                                    s.name,
                                    unlocked && s.unlockedText
                                ]}>
                                    {item.title}
                                </Text>

                                <Text style={s.desc}>
                                    {item.subtitle}
                                </Text>

                                <View style={s.track}>
                                    <View
                                        style={[
                                            s.fill,
                                            unlocked && s.fillUnlocked,
                                            {
                                                width: `${progress * 100}%`,
                                            },
                                        ]}
                                    />
                                </View>

                                <Text style={s.progress}>
                                    {unlocked
                                        ? "Unlocked"
                                        : `${Math.min(value, item.goal)} / ${item.goal}`}
                                </Text>
                            </View>
                        </View>
                    );
                }}
                ListEmptyComponent={
                    <View style={s.emptyState}>
                        <Ionicons name="trophy-outline" size={80} color={colors.muted} />
                        <Text style={s.emptyTitle}>No achievements yet</Text>
                        <Text style={s.emptySub}>Keep completing habits to earn your first award!</Text>
                    </View>
                }
            />
        </Screen>
    );
}

const s = StyleSheet.create({
    head: {
        padding: 20,
        paddingVertical: 10,
    },

    title: {
        color: colors.text,
        fontSize: 36,
        fontWeight: "800",
        letterSpacing: -1,
        marginBottom: 8, // Added a small margin so the title isn't touching the badge
    },

    subHeader: {
        flexDirection: "row",
        alignItems: "center",
    },

    nextUp: {
        color: colors.gold,
        fontWeight: "600",
        fontSize: 13,
        backgroundColor: colors.card2, // Replaced custom rgba with theme color
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        overflow: "hidden",
    },

    list: {
        padding: 20,
        paddingTop: 5,
        paddingBottom: 120,
    },

    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 16,
        flexDirection: "row",
        gap: 14,
        marginBottom: 12,
    },

    unlocked: {
        backgroundColor: colors.card2,
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },

    unlockedText: {
        color: colors.gold,
    },

    emoji: {
        fontSize: 34,
    },

    locked: {
        opacity: 0.3,
    },

    name: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
    },

    desc: {
        color: colors.muted,
        fontSize: 12,
        marginTop: 3,
    },

    track: {
        height: 5,
        backgroundColor: colors.card2,
        borderRadius: 4,
        marginTop: 12,
    },

    fill: {
        height: 5,
        backgroundColor: colors.gold,
        borderRadius: 4,
    },

    fillUnlocked: {
        shadowColor: colors.gold,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 6,
        elevation: 6,
    },

    progress: {
        color: colors.muted,
        fontSize: 11,
        marginTop: 6,
    },

    listContainer: {
        paddingBottom: 52,
    },

    emptyState: {
        alignItems: "center",
        marginTop: 60,
        paddingHorizontal: 20,
    },

    emptyTitle: {
        color: colors.text,
        fontSize: 22,
        fontWeight: "800",
        marginTop: 16,
    },

    emptySub: {
        color: colors.muted,
        fontSize: 16,
        textAlign: "center",
        marginTop: 8,
        lineHeight: 22,
    },
});