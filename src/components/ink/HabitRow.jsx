import { useRef } from "react";
import { Animated, Pressable, View } from "react-native";
import { router } from "expo-router";
import Bump from "../Bump";
import Check from "../Check";
import Text from "../Text";
import { DayDots } from "../Dots";
import { useHabits } from "../../context/HabitContext";
import { createStyles } from "../../utils/createStyles";
import { getLastDays, isCompletedOnDate, today } from "../../utils/dates";

export default function HabitRow({ habit }) {
    const { completeHabit } = useHabits();
    const s = useStyles();
    const scale = useRef(new Animated.Value(1)).current;
    const done = isCompletedOnDate(habit, today());

    const animateScale = (value) => {
        Animated.spring(scale, {
            toValue: value,
            friction: 8,
            tension: 170,
            useNativeDriver: true,
        }).start();
    };

    const handleComplete = (event) => {
        event.stopPropagation();
        completeHabit(habit.id, event);
    };

    return (
        <Pressable style={s.row} onPress={() => router.push(`/details/${habit.id}`)}>
            <View style={s.left}>
                <Bump habit={habit}>
                    <Text
                        style={[s.streak, habit.streak === 0 && s.noStreak, habit.streak > 99 && s.longStreak]}
                        allowFontScaling={false}
                    >
                        {habit.streak}
                    </Text>
                </Bump>
            </View>

            <View style={s.info}>
                <Text style={s.name} numberOfLines={1}>{habit.name}</Text>
                <DayDots habit={habit} days={getLastDays(21)} size={6} drop />
            </View>

            <Pressable
                onPress={handleComplete}
                onPressIn={() => animateScale(0.88)}
                onPressOut={() => animateScale(1)}
                style={s.checkTouch}
                accessibilityRole="button"
                accessibilityLabel={`${done ? "Undo" : "Complete"} ${habit.name}`}
            >
                <Animated.View style={{ transform: [{ scale }] }}>
                    <Check habit={habit} done={done} size={42} iconSize={24} />
                </Animated.View>
            </Pressable>
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        height: 83,
        flexDirection: "row",
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: colors.line,
    },

    left: {
        width: 62,
        alignItems: "flex-start",
    },

    streak: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 38,
        letterSpacing: -2,
        paddingRight: 4, // iOS cuts the last number without this
    },

    noStreak: {
        color: colors.noStreak,
    },

    longStreak: {
        fontSize: 28,
        letterSpacing: -1.5,
    },

    info: {
        flex: 1,
        marginRight: 8,
        gap: 7,
    },

    name: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 18,
    },

    // bigger than the circle, so it is easy to hit
    checkTouch: {
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        marginRight: -3,
    },
}));
