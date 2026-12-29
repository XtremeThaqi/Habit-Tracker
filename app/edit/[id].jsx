import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import HabitForm from "../../src/components/HabitForm";
import HabitMissing from "../../src/components/HabitMissing";
import Row from "../../src/components/Row";
import { useHabits } from "../../src/context/HabitContext";
import { showAlert } from "../../src/utils/alert";
import { createStyles } from "../../src/utils/createStyles";

export default function EditHabit() {
    const s = useStyles();
    const { id } = useLocalSearchParams();
    const { habits, updateHabit, resetHabit, deleteHabit } = useHabits();
    const habit = habits.find((h) => h.id.toString() === id);

    if (!habit) return <HabitMissing />;

    const goToDetails = () => router.dismissTo(`/details/${habit.id}`);

    const save = async (values) => {
        const updated = await updateHabit(habit.id, values);
        if (updated) goToDetails();
        return !!updated;
    };

    const reset = () => {
        showAlert(
            "Reset Habit",
            "This action cannot be undone. All completed days and progress will be removed.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Reset",
                    style: "destructive",
                    onPress: () => {
                        resetHabit(habit.id);
                        goToDetails();
                    },
                },
            ]
        );
    };

    const remove = () => {
        showAlert(
            "Delete Habit",
            "This action will permanently delete this habit and all its history. This cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        router.dismissTo("/(tabs)");
                        deleteHabit(habit.id);
                    },
                },
            ]
        );
    };

    return (
        <HabitForm
            title="Edit habit"
            command="edit"
            buttonText="Save"
            errorText="Unable to save changes. Please try again."
            habit={habit}
            onSave={save}
        >
            <View style={s.card}>
                <Row icon="restart" title="Reset progress" height={54} onPress={reset} />
                <Row icon="trash-can-outline" title="Delete habit" height={54} danger line onPress={remove} />
            </View>
        </HabitForm>
    );
}

const useStyles = createStyles(({ card }) => ({
    card: {
        ...card,
        marginTop: 14,
    },
}));
