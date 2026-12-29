import { router } from "expo-router";
import HabitForm from "../src/components/HabitForm";
import { useHabits } from "../src/context/HabitContext";

export default function Create() {
    const { habits, addHabit } = useHabits();
    const isFull = habits.length >= 100; // the server takes no more

    const save = async (values) => {
        const habit = await addHabit(values);
        if (habit) router.dismissTo("/(tabs)");
        return !!habit;
    };

    return (
        <HabitForm
            title="New habit"
            command="add"
            buttonText="Create habit"
            errorText={isFull ? "You can have at most 100 habits." : "Unable to create habit. Please try again."}
            onSave={save}
        />
    );
}
