import { View, Text, Pressable, StyleSheet } from "react-native";
import * as Haptics from "expo-haptics";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { router } from "expo-router";
import { colors } from "../theme";
import { today, useHabits } from "../context/HabitContext";

export default function HabitCard({ habit, onDelete, }) {
    const { toggle } = useHabits();
    const done = !!habit.history?.[today()];
    const x = useSharedValue(0);
    const style = useAnimatedStyle(() => ({
        transform: [
            {
                translateX: x.value,
            },
        ],
    }));

    const pan = Gesture.Pan()
        .activeOffsetX([-10, 10])
        .failOffsetY([-10, 10])
        .onUpdate((e) => {
            x.value = Math.min(
                0,
                Math.max(-88, e.translationX)
            );
        })
        .onEnd(() => {
            x.value = withSpring(
                x.value < -42 ? -88 : 0
            );
        });

    const complete = () => {
        Haptics.impactAsync(
            Haptics.ImpactFeedbackStyle.Medium
        );
        toggle(habit.id);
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

            <GestureDetector gesture={pan}>
                <Animated.View
                    style={[
                        s.card,
                        done && s.done,
                        style,
                    ]}
                >
                    <Pressable
                        onPress={() =>
                            router.push(`/habit/${habit.id}`)
                        }
                        style={s.main}
                        android_ripple={{
                            color: "transparent",
                        }}
                    >
                        <Text style={s.emoji}>
                            {habit.emoji || "⭐"}
                        </Text>

                        <View style={{ flex: 1 }}>
                            <Text style={s.name}>
                                {habit.name}
                            </Text>

                            <Text style={s.sub}>
                                {habit.total === 0
                                    ? "No progress yet"
                                    : done
                                        ? "✓ Completed today"
                                        : habit.streak > 0
                                            ? `🔥 ${habit.streak} ${habit.streak === 1 ? "day" : "days"
                                            } streak`
                                            : `${habit.total} ${habit.total === 1
                                                ? "completion"
                                                : "completions"
                                            }`}
                            </Text>
                        </View>
                    </Pressable>

                    <Pressable
                        onPress={complete}
                        style={[
                            s.check,
                            done && s.checked,
                        ]}
                        android_ripple={{
                            color: "transparent",
                        }}
                    >
                        <Text style={s.tick}>
                            {done ? "✓" : ""}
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
        fontWeight: "900",
        fontSize: 18,
    },

    delete: {
        position: "absolute",
        right: 0,
        width: 88,
        top: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
    },

    deleteText: {
        fontWeight: "800",
        color: "#fff",
    },

});