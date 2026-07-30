import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import Screen from "../../src/components/Screen";
import { colors } from "../../src/theme";
import TodayView from "../../src/views/TodayView";

export default function Home() {
    return (
        <Screen>
            <View style={s.headerRow}>
                <View style={s.leftGroup}>
                    <Text style={s.kicker}>YOUR ROUTINES</Text>
                    <Text style={s.title}>Habits</Text>
                </View>

                <View style={s.rightGroup}>
                    <Pressable style={s.rightButtons} onPress={() => router.push("/create") }>
                        <Ionicons name="add" size={28} color={colors.text} />
                    </Pressable>
                </View>
            </View>

            <View style={s.listContainer}>
                <TodayView />
            </View>
        </Screen>
    );
}

const s = StyleSheet.create({
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 16,
        zIndex: 10,
    },

    leftGroup: {
        flex: 1,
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

    rightGroup: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    rightButtons: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: "center",
        justifyContent: "center",
    },

    listContainer: {
        flex: 1,
    },
});