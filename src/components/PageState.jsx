import { View, Text, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme";

// what a tab shows instead of its page: loading, no connection or no habits
export default function PageState({ loading, error, onRetry, name = "habits", emptyText }) {
    if (loading) {
        return (
            <View style={s.container}>
                <ActivityIndicator size="large" color={colors.muted} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={s.container}>
                <MaterialCommunityIcons name="wifi-off" size={64} color={colors.muted} />
                <Text style={s.title}>Can't load your {name}</Text>
                <Text style={s.text}>
                    Check your internet and try again. Your streaks are safe.
                </Text>
                <Pressable style={s.retryButton} onPress={onRetry} accessibilityRole="button">
                    <Text style={s.retryText}>Try again</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={s.container}>
            <Ionicons name="calendar-outline" size={76} color={colors.muted} />
            <Text style={s.title}>No habits yet</Text>
            <Text style={s.text}>{emptyText}</Text>
            <Pressable style={s.addButton} onPress={() => router.push("/create")} accessibilityRole="button">
                <Text style={s.addText}>Add First Habit</Text>
            </Pressable>
        </View>
    );
}

const s = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 40,
        marginTop: -80,
    },

    title: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "800",
        marginTop: 20,
        marginBottom: 8,
        textAlign: "center",
    },

    text: {
        color: colors.muted,
        fontSize: 17,
        textAlign: "center",
        marginBottom: 30,
        maxWidth: 240,
        lineHeight: 22,
    },

    addButton: {
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderRadius: 26,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        elevation: 6,
    },

    addText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },

    retryButton: {
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderRadius: 26,
        backgroundColor: colors.orange,
    },

    retryText: {
        color: colors.onOrange,
        fontSize: 16,
        fontWeight: "700",
    },
});
