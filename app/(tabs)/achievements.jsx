import { View, Text, FlatList, StyleSheet } from "react-native";
import Screen from "../../src/components/Screen";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";

import { awards } from "../../src/data/awards";

export default function Achievements() {
    const { habits } = useHabits();
    const max = Math.max(0, ...habits.map((h) => h.streak));
    const total = habits.reduce((a, h) => a + (h.total || 0), 0);
    const unlockedCount = awards.filter((a) => {
        const type = a.type || (a[1] && a[1].includes("Step") ? 'total' : 'streak');
        const goal = a.goal ?? a[3];
        const value = type === 'total' ? total : max;
        return value >= (goal || 0);
    }).length;

    return (
        <Screen>
            <View style={s.head}>
                <Text style={s.kicker}>MILESTONES</Text>

                <Text style={s.title}>
                    Achievements
                </Text>

                <Text style={s.copy}>
                    {unlockedCount} of {awards.length} unlocked
                </Text>
            </View>

            <FlatList
                data={
                    [...awards].sort((a, b) => {
                        const aType = a.type || (a[1] && a[1].includes("Step") ? 'total' : 'streak');
                        const bType = b.type || (b[1] && b[1].includes("Step") ? 'total' : 'streak');
                        const aGoal = a.goal ?? a[3] ?? 0;
                        const bGoal = b.goal ?? b[3] ?? 0;
                        const aValue = aType === 'total' ? total : max;
                        const bValue = bType === 'total' ? total : max;
                        const aUnlocked = aValue >= aGoal;
                        const bUnlocked = bValue >= bGoal;
                        return aUnlocked - bUnlocked;
                    })
                }
                keyExtractor={(item) => item.id ?? item[1]}
                contentContainerStyle={s.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                    const type = item.type || (item[1] && item[1].includes("Step") ? 'total' : 'streak');
                    const goal = item.goal ?? item[3] ?? 0;
                    const value = type === 'total' ? total : max;
                    const unlocked = value >= goal;
                    const progress = goal > 0 ? Math.min(1, value / goal) : 0;

                    const emoji = item.emoji ?? item[0];
                    const title = item.title ?? item[1];
                    const desc = item.subtitle ?? item[2];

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
                                {emoji}
                            </Text>

                            <View style={{ flex: 1 }}>
                                <Text style={s.name}>
                                    {title}
                                </Text>

                                <Text style={s.desc}>
                                    {desc}
                                </Text>

                                <View style={s.track}>
                                    <View
                                        style={[
                                            s.fill,
                                            {
                                                width: `${progress * 100}%`,
                                            },
                                        ]}
                                    />
                                </View>

                                <Text style={s.progress}>
                                    {unlocked
                                        ? "Unlocked"
                                        : `${Math.min(value, goal)} / ${goal}`}
                                </Text>
                            </View>
                        </View>
                    );
                }}
            />
        </Screen>
    );
}

const s = StyleSheet.create({
    head: {
        padding: 20,
    },

    kicker: {
        color: colors.gold,
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1,
    },

    title: {
        color: colors.text,
        fontSize: 32,
        fontWeight: "800",
        letterSpacing: -1,
    },

    copy: {
        color: colors.muted,
        marginTop: 5,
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
        backgroundColor: "#282317",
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
        overflow: "hidden",
    },

    fill: {
        height: 5,
        backgroundColor: colors.gold,
        borderRadius: 4,
    },

    progress: {
        color: colors.muted,
        fontSize: 11,
        marginTop: 6,
    },
});