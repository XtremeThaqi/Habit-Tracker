import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import HabitForm from "../../src/components/HabitForm";
import HabitMissing from "../../src/components/HabitMissing";
import { useHabits } from "../../src/context/HabitContext";
import { colors } from "../../src/theme";

export default function EditHabit() {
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
        Alert.alert(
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
        Alert.alert(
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
            buttonText="Save"
            errorText="Unable to save changes. Please try again."
            habit={habit}
            onSave={save}
        >
            <View style={s.card}>
                <Pressable style={s.row} onPress={reset} accessibilityRole="button">
                    <MaterialCommunityIcons name="restart" size={24} color={colors.muted} />
                    <Text style={s.text}>Reset progress</Text>
                </Pressable>
                <View style={s.line} />
                <Pressable style={s.row} onPress={remove} accessibilityRole="button">
                    <MaterialCommunityIcons name="trash-can-outline" size={24} color={colors.dangerText} />
                    <Text style={[s.text, s.deleteText]}>Delete habit</Text>
                </Pressable>
            </View>
        </HabitForm>
    );
}

const s = StyleSheet.create({
    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        marginTop: 24,
    },

    row: {
        height: 60,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingHorizontal: 18,
    },

    line: {
        height: 1,
        backgroundColor: colors.border,
    },

    text: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
    },

    deleteText: {
        color: colors.dangerText,
    },
});
