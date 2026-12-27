import { Text, StyleSheet, ScrollView } from "react-native";
import HabitCard from "../components/HabitCard";
import PageState from "../components/PageState";
import WeekRow from "../components/WeekRow";
import { useHabits } from "../context/HabitContext";
import { isCompletedOnDate, today } from "../utils/dates";
import { colors } from "../theme";

export default function TodayView() {
    const { habits, loading, loadError, retryLoading } = useHabits();

    if (habits.length === 0) {
        return (
            <PageState
                loading={loading}
                error={loadError}
                onRetry={retryLoading}
                emptyText="Start your journey by creating your first habit."
            />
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
});
