import { useState } from "react";
import { View, Text, Pressable, StyleSheet, } from "react-native";
import { router } from "expo-router";
import Screen from "../../src/components/Screen";
import { colors } from "../../src/theme";

import TodayView from "../../src/views/TodayView";
import WeeklyView from "../../src/views/WeeklyView";
import MonthlyView from "../../src/views/MonthlyView";
import OverallView from "../../src/views/OverallView";

const views = [
    "Today",
    "Weekly",
    "Monthly",
    "Overall",
];

export default function Home() {
    const [view, setView] = useState("Today");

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
                {views.map(v => (
                    <Pressable
                        key={v}
                        onPress={() => setView(v)}
                        style={[
                            s.seg,
                            view === v && s.active
                        ]}
                    >
                        <Text
                            style={[
                                s.segText,
                                view === v && s.activeText
                            ]}
                        >
                            {v}
                        </Text>

                    </Pressable>
                ))}
            </View>
            
            {
                view === "Today" &&
                <TodayView />
            }
            {
                view === "Weekly" &&
                <WeeklyView />
            }
            {
                view === "Monthly" &&
                <MonthlyView />
            }
            {
                view === "Overall" &&
                <OverallView />
            }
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
    },

    segment: {
        marginHorizontal: 20,
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 3,
        flexDirection: "row",
        marginBottom: "10"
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

});