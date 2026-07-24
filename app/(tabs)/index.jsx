import { useState } from "react";
import {
    View,
    Text,
    Pressable,
    FlatList,
    Alert,
    StyleSheet,
} from "react-native";

import { router } from "expo-router";

import Screen from "../../src/components/Screen";
import HabitCard from "../../src/components/HabitCard";
import Heatmap from "../../src/components/Heatmap";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";

const views = [
    "Today",
    "Weekly",
    "Monthly",
    "Overall",
];

export default function Home() {
    const { habits, remove } = useHabits();

    const [view, setView] = useState("Today");

    const confirm = (id) => {
        Alert.alert(
            "Delete habit?",
            "This removes its history permanently.",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => remove(id),
                },
            ]
        );
    };

    return (
        <Screen>
            <View style={s.head}>
                <View>
                    <Text style={s.kicker}>
                        YOUR ROUTINES
                    </Text>

                    <Text style={s.title}>
                        Habits
                    </Text>
                </View>

                <Pressable
                    onPress={() => router.push("/create")}
                    style={s.add}
                >
                    <Text style={s.addText}>
                        ＋
                    </Text>
                </Pressable>
            </View>

            <View style={s.segment}>
                {views.map((v) => (
                    <Pressable
                        key={v}
                        onPress={() => setView(v)}
                        style={[
                            s.seg,
                            v === view && s.active,
                        ]}
                    >
                        <Text
                            style={[
                                s.segText,
                                v === view && s.activeText,
                            ]}
                        >
                            {v}
                        </Text>
                    </Pressable>
                ))}
            </View>

            {view === "Today" ? (
                <FlatList
                    data={habits}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(x) => x.id}
                    contentContainerStyle={s.list}
                    renderItem={({ item, index }) => (
                        <HabitCard
                            habit={item}
                            index={index}
                            onDelete={() => confirm(item.id)}
                        />
                    )}
                    ListEmptyComponent={
                        <View style={s.empty}>
                            <Text style={s.emptyIcon}>
                                ✦
                            </Text>

                            <Text style={s.emptyTitle}>
                                Start something good
                            </Text>

                            <Text style={s.emptyCopy}>
                                Tap the plus button to create your first habit.
                            </Text>
                        </View>
                    }
                />
            ) : (
                <FlatList
                    data={habits}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(x) => x.id}
                    contentContainerStyle={s.list}
                    renderItem={({ item }) => (
                        <View style={s.overview}>
                            <Text style={s.ovEmoji}>
                                {item.emoji}
                            </Text>

                            <View style={{ flex: 1 }}>
                                <Text style={s.ovName}>
                                    {item.name}
                                </Text>

                                <Text style={s.ovSub}>
                                    {
                                        view === "Weekly"
                                            ? `${item.streak} day current streak`
                                            : view === "Monthly"
                                                ? "Last 30 days"
                                                : "Lifetime activity"
                                    }
                                </Text>

                                {view !== "Weekly" && (
                                    <Heatmap
                                        history={item.history}
                                    />
                                )}
                            </View>
                        </View>
                    )}
                />
            )}
        </Screen>
    );
}

const s = StyleSheet.create({
    head: {
        padding: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    kicker: {
        color: colors.accent,
        fontWeight: "800",
        fontSize: 11,
        letterSpacing: 1,
    },

    title: {
        color: colors.text,
        fontSize: 34,
        fontWeight: "800",
        letterSpacing: -1,
    },

    add: {
        height: 38,
        width: 38,
        borderRadius: 19,
        backgroundColor: colors.card2,
        alignItems: "center",
        justifyContent: "center",
    },

    addText: {
        color: colors.accent,
        fontSize: 26,
        marginTop: -2,
    },

    segment: {
        marginHorizontal: 20,
        marginBottom: 10,
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 3,
        flexDirection: "row",
    },

    seg: {
        flex: 1,
        paddingVertical: 8,
        alignItems: "center",
        borderRadius: 9,
    },

    active: {
        backgroundColor: colors.card2,
    },

    segText: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: "600",
    },

    activeText: {
        color: colors.text,
    },

    list: {
        paddingTop: 20,
        paddingBottom: 120,
    },

    empty: {
        alignItems: "center",
        paddingTop: 115,
        paddingHorizontal: 40,
    },

    emptyIcon: {
        fontSize: 48,
        color: colors.accent,
    },

    emptyTitle: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "700",
        marginTop: 14,
    },

    emptyCopy: {
        color: colors.muted,
        textAlign: "center",
        marginTop: 7,
        lineHeight: 20,
    },

    overview: {
        backgroundColor: colors.card,
        borderRadius: 20,
        marginHorizontal: 20,
        marginBottom: 12,
        padding: 16,
        flexDirection: "row",
        gap: 14,
    },

    ovEmoji: {
        fontSize: 30,
    },

    ovName: {
        color: colors.text,
        fontWeight: "700",
        fontSize: 16,
    },

    ovSub: {
        color: colors.muted,
        fontSize: 12,
        marginVertical: 7,
    },
});