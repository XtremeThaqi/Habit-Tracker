import { useRef } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useHabits } from "../context/HabitContext";
import { isCompletedOnDate, today } from "../utils/dates";
import { colors } from "../theme";

function streakText(streak) {
    if (!streak) return "Start today";
    if (streak === 1) return "1 day in a row";
    return `${streak} days in a row`;
}

export default function HabitCard({ habit }) {
    const { completeHabit } = useHabits();
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const done = isCompletedOnDate(habit, today());

    const animateScale = (value) => {
        Animated.spring(scaleAnim, {
            toValue: value,
            friction: 8,
            tension: 170,
            useNativeDriver: true,
        }).start();
    };

    const handleComplete = (event) => {
        event?.stopPropagation?.();
        completeHabit(habit.id);
    };

    return (
        <Pressable
            style={s.card}
            onPress={() => router.push(`/details/${habit.id}`)}
        >
            <MaterialCommunityIcons
                name={habit.emoji || "star-outline"}
                size={26}
                color={done ? colors.orange : colors.muted}
            />

            <View style={s.info}>
                <Text style={s.name} numberOfLines={1}>{habit.name}</Text>
                <Text style={s.streak}>{streakText(habit.streak)}</Text>
            </View>

            <Pressable
                onPress={handleComplete}
                onPressIn={() => animateScale(0.88)}
                onPressOut={() => animateScale(1)}
                style={s.checkTouch}
                accessibilityRole="button"
                accessibilityLabel={`${done ? "Undo" : "Complete"} ${habit.name}`}
            >
                <Animated.View style={[s.check, done && s.checkDone, { transform: [{ scale: scaleAnim }] }]}>
                    {done && <MaterialCommunityIcons name="check-bold" size={18} color={colors.onOrange} />}
                </Animated.View>
            </Pressable>
        </Pressable>
    );
}

const s = StyleSheet.create({
    card: {
        height: 72,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        paddingLeft: 16,
        paddingRight: 8,
        marginBottom: 8,
    },

    info: {
        flex: 1,
        marginLeft: 14,
        marginRight: 8,
    },

    name: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "600",
    },

    streak: {
        color: colors.muted,
        fontSize: 13,
        marginTop: 2,
    },

    checkTouch: {
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
    },

    check: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: colors.ring,
        alignItems: "center",
        justifyContent: "center",
    },

    checkDone: {
        backgroundColor: colors.orange,
        borderColor: colors.orange,
    },
});
