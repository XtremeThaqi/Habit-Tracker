import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import HabitCard from "../components/HabitCard";
import WeekRow from "../components/WeekRow";
import { useHabits } from "../context/HabitContext";
import { isCompletedOnDate, today } from "../utils/dates";
import { colors } from "../theme";

export default function TodayView() {
    const { habits, loading, loadError, retryLoading } = useHabits();

    if (loading && habits.length === 0) {
        return (
            <View style={s.emptyContainer}>
                <ActivityIndicator size="large" color={colors.muted} />
            </View>
        );
    }

    if (loadError && habits.length === 0) {
        return (
            <View style={s.emptyContainer}>
                <View style={s.iconWrapper}>
                    <MaterialCommunityIcons name="wifi-off" size={64} color={colors.muted} />
                </View>
                <Text style={s.emptyTitle}>Can't load your habits</Text>
                <Text style={s.emptySubtitle}>
                    Check your internet and try again. Your streaks are safe.
                </Text>
                <Pressable style={s.retryButton} onPress={retryLoading} accessibilityRole="button">
                    <Text style={s.retryButtonText}>Try again</Text>
                </Pressable>
            </View>
        );
    }

    if (habits.length === 0) {
        return (
            <View style={s.emptyContainer}>
                <View style={s.iconWrapper}>
                    <Ionicons name="calendar-outline" size={76} color={colors.muted} />
                </View>
                <Text style={s.emptyTitle}>No habits yet</Text>
                <Text style={s.emptySubtitle}>
                    Start your journey by creating your first habit.
                </Text>
                <Pressable
                    style={s.emptyButton}
                    onPress={() => router.push("/create")}
                >
                    <Text style={s.emptyButtonText}>Add First Habit</Text>
                </Pressable>
            </View>
        );
    }

    const doneCount = habits.filter((habit) => isCompletedOnDate(habit, today())).length;

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.container}
        >
            <WeekRow habits={habits} />
            <Text style={s.summary}>
                {doneCount === habits.length
                    ? "All done for today"
                    : `${doneCount} of ${habits.length} done today`}
            </Text>
            {habits.map((habit) => (
                <HabitCard
                    key={habit.id}
                    habit={habit}
                />
            ))}
        </ScrollView>
    );
}

const s = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingTop: 14,
        paddingBottom: 110, // space for the floating tab bar
    },

    summary: {
        color: colors.text,
        fontSize: 15,
        fontWeight: "600",
        marginTop: 27,
        marginBottom: 12,
    },

    emptyContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 40,
        marginTop: -80,
    },

    iconWrapper: {
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
        elevation: 4,
    },

    emptyTitle: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "800",
        marginBottom: 8,
        textAlign: "center",
    },

    emptySubtitle: {
        color: colors.muted,
        fontSize: 17,
        textAlign: "center",
        marginBottom: 30,
        maxWidth: 240,
        lineHeight: 22,
    },

    emptyButton: {
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderRadius: 26,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        elevation: 6,
    },

    retryButton: {
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderRadius: 26,
        backgroundColor: colors.orange,
    },

    retryButtonText: {
        color: colors.onOrange,
        fontSize: 16,
        fontWeight: "700",
    },

    emptyButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 0,
    },
});