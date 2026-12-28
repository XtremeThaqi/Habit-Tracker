import { View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useReducedMotion } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "../Text";
import Up from "../Up";
import { numbers } from "../../data/numbers";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { inDays } from "../../utils/dates";
import { getPart, useClock } from "../../utils/motion";

// a long name or a long word gets smaller letters, so it fits in three lines
function getNameSize(name, size) {
    const longestWord = Math.max(...name.split(" ").map((word) => word.length));
    if (name.length > 36 || longestWord > 15) return size * 0.54;
    if (name.length > 22 || longestWord > 10) return size * 0.7;
    return size;
}

// "Seven of seven days, and 9 days in a row."
function getText({ done, total, streak }) {
    const days = `${numbers[done]} of ${numbers[total].toLowerCase()} ${total === 1 ? "day" : "days"}`;
    return streak > 0 ? `${days}, and ${inDays(streak)} in a row.` : `${days}.`;
}

function Shape({ day, index, clock }) {
    const s = useStyles();
    const popStyle = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(getPart(clock.value, 350 + index * 80, 400), [0, 0.6, 1], [0.3, 1.18, 1]) }],
    }));

    return <Animated.View style={[s.shape, popStyle]}><View style={s[day]} /></Animated.View>;
}

// page 2
export default function StrongestHabit({ week, top }) {
    const { colors, week: { name: nameSize } } = useLook().look;
    const s = useStyles();
    const clock = useClock(1300, useReducedMotion());
    const { habit, days } = week.strongest;
    const size = getNameSize(habit.name, nameSize);

    return (
        <View style={[s.page, { top: top + 103 }]}>
            <Up clock={clock} delay={0}><Text style={s.title}>Your strongest habit</Text></Up>
            <Up clock={clock} delay={100} style={s.icon}>
                <MaterialCommunityIcons name={habit.emoji} size={110} color={colors.accent} />
            </Up>
            <Up clock={clock} delay={200}>
                <Text
                    style={[s.name, { fontSize: size, lineHeight: size * 1.04, letterSpacing: size * -0.034 }]}
                    numberOfLines={3}
                >
                    {habit.name}
                </Text>
            </Up>
            <Up clock={clock} delay={300}><Text style={s.text}>{getText(week.strongest)}</Text></Up>
            <View style={s.shapes}>
                {days.map((day, i) => <Shape key={i} day={day} index={i} clock={clock} />)}
            </View>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, buttonRadius }) => {
    const shape = { width: 40, height: 40, borderRadius: Math.min(buttonRadius, 20) };

    return {
        page: {
            position: "absolute",
            left: 20,
            right: 20,
            pointerEvents: "none", // the taps are for the page behind it
        },

        title: {
            color: colors.text,
            fontFamily: fonts.chip,
            fontSize: 22,
            lineHeight: 28,
        },

        icon: {
            marginTop: 24,
            marginBottom: 16,
        },

        name: {
            color: colors.text,
            fontFamily: fonts.heavy,
            paddingVertical: 8, // iOS cuts the letters without this
        },

        text: {
            maxWidth: 330,
            color: colors.muted,
            fontFamily: fonts.regular,
            fontSize: 22,
            lineHeight: 30,
            marginTop: 10,
        },

        shapes: {
            flexDirection: "row",
            gap: 9,
            marginTop: 30,
        },

        shape: {
            width: 40,
            height: 40,
            alignItems: "center",
            justifyContent: "center",
        },

        done: {
            ...shape,
            backgroundColor: colors.done,
        },

        missed: {
            ...shape,
            backgroundColor: colors.faint,
        },

        off: {
            ...shape,
            width: 12,
            height: 12,
            backgroundColor: colors.missed,
        },
    };
});
