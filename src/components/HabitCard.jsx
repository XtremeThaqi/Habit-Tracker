import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from "react-native";

import { router } from "expo-router";

import {
    useHabits,
    today,
} from "../context/HabitContext";

import { colors } from "../theme";

export default function HabitCard({
    habit,
}) {
    const {
        completeHabit,
    } = useHabits();

    const completedToday =
        (habit.completions || []).some(
            c =>
                c.date.startsWith(today()) &&
                c.completed
        );

    const formatTime = (time) => {
        if (!time) {
            return "";
        }

        return time.slice(0, 5);
    };

    return (
        <View style={s.card}>
            <Pressable
                style={s.main}
                onPress={() =>
                    router.push(
                        `/habits/${habit.id}`
                    )
                }
            >
                <Text style={s.emoji}>
                    {habit.emoji || "⭐"}
                </Text>

                <View style={s.info}>
                    {
                        habit.start_time &&
                        habit.end_time &&
                        (
                            <Text style={s.time}>
                                {formatTime(
                                    habit.start_time
                                )}
                                {" → "}
                                {formatTime(
                                    habit.end_time
                                )}
                            </Text>
                        )
                    }

                    <Text style={s.name}>
                        {habit.name}
                    </Text>
                </View>
            </Pressable>

            <Pressable
                onPress={() =>
                    completeHabit(
                        habit.id
                    )
                }
                style={[
                    s.check,
                    completedToday &&
                    s.checked,
                ]}
            />
        </View>
    );
}

const s = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: 26,
        borderWidth: 1,
        borderColor: colors.border,
        height: 74,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
    },

    main: {
        flex: 1,
        justifyContent: "center",
    },

    emoji: {
        fontSize: 28,
        position: "absolute",
        left: 0,
    },

    info: {
        marginLeft: 50,
    },

    time: {
        color: colors.muted,
        fontSize: 12,
        marginBottom: 2,
    },

    name: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "800",
    },

    check: {
        width: 28,
        height: 28,
        borderRadius: 15,
        borderWidth: 1.5,
        borderColor: colors.borderSoft,
        backgroundColor: colors.card,
    },

    checked: {
        backgroundColor: colors.green,
        borderColor: colors.greenGlow,
        shadowColor: colors.green,
        shadowOpacity: 0.9,
        shadowRadius: 18,
        shadowOffset: {
            width: 0,
            height: 0,
        },
        elevation: 15,
    },
});