import { View, Text, FlatList, StyleSheet } from "react-native";
import Screen from "../../src/components/Screen";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";

const awards = [
    ["🌱", "First Step", "Complete a habit once", 1],
    ["🔥", "Getting Started", "Reach a 7-day streak", 7],
    ["⚡", "Consistency Master", "Reach a 15-day streak", 15],
    ["🏆", "Habit Champion", "Reach a 30-day streak", 30],
    ["💎", "Diamond Discipline", "Reach a 60-day streak", 60],
    ["👑", "Unstoppable", "Reach a 100-day streak", 100],
    ["🏛️", "Legendary", "Reach a 365-day streak", 365],
    ["🌟", "Perfect Week", "Complete every active habit for 7 days", 7],
    ["📅", "Perfect Month", "Complete every active habit for 30 days", 30],
    // 👇 ADDED YOUR NEW ACHIEVEMENT HERE
    ["🏅", "70-Day Legend", "Reach a 70-day streak! You are a true legend.", 70],
];

export default function Achievements() {
    const { habits } = useHabits();
    const max = Math.max(0, ...habits.map((h) => h.streak));
    const total = habits.reduce((a, h) => a + h.total, 0);
    const unlockedCount = awards.filter(
        (a) => (a[1].includes("Step") ? total : max) >= a[3]
    ).length;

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
                        const aValue = a[1].includes("Step") ? total : max;
                        const bValue = b[1].includes("Step") ? total : max;
                        const aUnlocked = aValue >= a[3];
                        const bUnlocked = bValue >= b[3];
                        return aUnlocked - bUnlocked;
                    })
                }
                keyExtractor={(item) => item[1]}
                contentContainerStyle={s.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                    const value = item[1].includes("Step") ? total : max;
                    const unlocked = value >= item[3];
                    const progress = Math.min(1, value / item[3]);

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
                                {item[0]}
                            </Text>

                            <View style={{ flex: 1 }}>
                                <Text style={s.name}>
                                    {item[1]}
                                </Text>

                                <Text style={s.desc}>
                                    {item[2]}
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
                                        : `${Math.min(value, item[3])} / ${item[3]}`}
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