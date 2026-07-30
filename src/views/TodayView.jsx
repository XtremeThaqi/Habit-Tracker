import { View, Text, StyleSheet, ScrollView } from "react-native";
import HabitCard from "../components/HabitCard";
import { useHabits } from "../context/HabitContext";
import { colors } from "../theme";

export default function TodayView() {
    const { habits, deleteHabit } = useHabits();

    if (habits.length === 0) {
        return (
            <View style={s.empty}>
                <Text style={s.emptyText}>
                    No habits yet. Create your first one.
                </Text>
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
                    onDelete={() => deleteHabit(habit.id)}
                />
            ))}

            <View style={{ height: 120 }} />
        </ScrollView>
    );
}

const s = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },

    empty: {
        alignItems: "center",
        marginTop: 50,
    },

    emptyText: {
        color: colors.muted,
        fontSize: 16,
    },
});