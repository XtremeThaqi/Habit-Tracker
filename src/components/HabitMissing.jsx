import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import Screen from "./Screen";
import { useHabits } from "../context/HabitContext";
import { colors } from "../theme";

// shown by Details and Edit when there is no habit with this id
export default function HabitMissing() {
    const { loading } = useHabits();

    return (
        <Screen>
            <View style={s.center}>
                {loading ? (
                    <ActivityIndicator size="large" color={colors.muted} />
                ) : (
                    <>
                        <Text style={s.title}>Habit not found</Text>
                        <Pressable
                            style={s.button}
                            onPress={() => router.dismissTo("/(tabs)")}
                            accessibilityRole="button"
                        >
                            <Text style={s.buttonText}>Back to Habits</Text>
                        </Pressable>
                    </>
                )}
            </View>
        </Screen>
    );
}

const s = StyleSheet.create({
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    title: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "800",
        marginBottom: 24,
    },

    button: {
        paddingHorizontal: 28,
        paddingVertical: 14,
        borderRadius: 26,
        backgroundColor: colors.orange,
    },

    buttonText: {
        color: colors.onOrange,
        fontSize: 16,
        fontWeight: "700",
    },
});
