import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { router } from "expo-router";
import { useHabits, today } from "../context/HabitContext";

export default function HabitCard({ habit, onDelete }) {
    const { completeHabit } = useHabits();

    const completedToday =
        (habit.completions || []).some(
            c =>
                c.date.startsWith(today()) &&
                c.completed
        );

    const completions =
        (habit.completions || [])
            .filter(c => c.completed)
            .length;

    const x = useSharedValue(0);

    const style = useAnimatedStyle(() => ({
        transform: [
            {
                translateX: x.value,
            },
        ],
    }));

    const pan =
        Gesture.Pan()
            .activeOffsetX([-10, 10])
            .failOffsetY([-10, 10])
            .onUpdate((e) => {
                x.value = Math.min(
                    0,
                    Math.max(
                        -88,
                        e.translationX
                    )
                );
            })
            .onEnd(() => {
                x.value = withSpring(
                    x.value < -42
                        ? -88
                        : 0
                );
            });

    const complete = () => {
        completeHabit(habit.id);
    };

    return (
        <View style={s.wrap}>
            <Pressable
                onPress={onDelete}
                style={s.delete}
            >
                <Text style={s.deleteText}>
                    Delete
                </Text>
            </Pressable>

            <GestureDetector
                gesture={pan}
                hitSlop={10}
            >
                <Animated.View
                    style={[
                        s.card,
                        completedToday && s.done,
                        style,
                    ]}
                >
                    <Pressable
                        style={s.main}
                        onPress={() =>
                            router.push(
                                `/habit/${habit.id}`
                            )
                        }
                    >
                        <Text style={s.emoji}>
                            {habit.emoji || "⭐"}
                        </Text>

                        <View style={s.info}>
                            {habit.start_time && habit.end_time && (
                                <Text style={s.time}>
                                    {habit.start_time} → {habit.end_time}
                                </Text>
                            )}

                            <Text style={s.name}>
                                {habit.name}
                            </Text>

                            <Text style={s.sub}>
                                {
                                    completedToday
                                        ? "✓ Completed today"
                                        : completions === 0
                                            ? "No progress yet"
                                            : `${completions} completions`
                                }
                            </Text>
                        </View>
                    </Pressable>

                    <Pressable
                        onPress={complete}
                        style={[
                            s.check,
                            completedToday && s.checked,
                        ]}
                    >
                        <Text style={s.tick}>
                            {completedToday ? "✓" : ""}
                        </Text>
                    </Pressable>
                </Animated.View>
            </GestureDetector>
        </View>
    );
}

const s = StyleSheet.create({
    wrap: {
        marginHorizontal: 20,
        marginBottom: 12,
        borderRadius: 22,
        backgroundColor: colors.danger,
        overflow: "hidden",
    },

    card: {
        backgroundColor: colors.card,
        borderRadius: 22,
        minHeight: 90,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
    },

    done: {
        backgroundColor: "#123021",
    },

    main: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 13,
    },

    emoji: {
        fontSize: 32,
    },

    info: {
        flex: 1,
    },

    time: {
        color: colors.muted,
        fontSize: 11,
        marginBottom: 3,
    },

    name: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "700",
    },

    sub: {
        color: colors.muted,
        fontSize: 13,
        marginTop: 5,
    },

    check: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: colors.muted,
        alignItems: "center",
        justifyContent: "center",
    },

    checked: {
        backgroundColor: colors.green,
        borderColor: colors.green,
    },

    tick: {
        color: "#061709",
        fontSize: 18,
        fontWeight: "900",
    },

    delete: {
        position: "absolute",
        right: 0,
        width: 88,
        top: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
    },

    deleteText: {
        color: "#fff",
        fontWeight: "800",
    },
});