import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import HabitCard from "../components/HabitCard";
import { useHabits } from "../context/HabitContext";
import { colors } from "../theme";

export default function TodayView() {
    const { habits, deleteHabit } = useHabits();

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

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.container}
        >
            {habits.map((habit) => (
                <HabitCard
                    key={habit.id}
                    habit={habit}
                />
            ))}
            <View style={{ height: 120 }} />
        </ScrollView>
    );
}

const s = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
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

    emptyButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 0,
    },
});