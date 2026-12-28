import { Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Bump from "../Bump";
import Check from "../Check";
import Text from "../Text";
import { useHabits } from "../../context/HabitContext";
import { useLook } from "../../context/LookContext";
import { useMinutesLeft } from "../../context/TimerContext";
import { createStyles } from "../../utils/createStyles";
import { isCompletedOnDate, today } from "../../utils/dates";
import { getCheckLabel, getRowText } from "../../utils/goals";
import { openPage } from "../../utils/pages";

export default function HabitRow({ habit }) {
    const { completeHabit } = useHabits();
    const { colors } = useLook().look;
    const s = useStyles();
    const done = isCompletedOnDate(habit, today());
    const goal = getRowText(habit, useMinutesLeft(habit));

    const handleComplete = (event) => {
        event.stopPropagation();
        completeHabit(habit.id, event);
    };

    return (
        <Pressable style={s.row} onPress={() => openPage(`/details/${habit.id}`)}>
            <Bump habit={habit}>
                <Text style={[s.streak, done && s.doneStreak, habit.streak > 99 && s.longStreak]} allowFontScaling={false}>
                    {habit.streak}
                </Text>
            </Bump>
            <MaterialCommunityIcons name={habit.emoji} size={26} color={colors.text} />
            <View style={s.info}>
                <Text style={s.name} numberOfLines={1}>{habit.name}</Text>
                {goal && <Text style={s.goal}>{goal}</Text>}
            </View>

            <Pressable
                style={s.checkTouch}
                onPress={handleComplete}
                accessibilityRole="button"
                accessibilityLabel={getCheckLabel(habit, done)}
            >
                <Check habit={habit} done={done} size={36} iconSize={21} />
            </Pressable>
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        height: 61,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.line,
    },

    streak: {
        width: 32,
        marginLeft: -1,
        marginRight: -1,
        color: colors.noStreak,
        fontFamily: fonts.heavy,
        fontSize: 26,
        letterSpacing: -1,
        textAlign: "center",
    },

    doneStreak: {
        color: colors.accent,
    },

    longStreak: {
        fontSize: 18,
        letterSpacing: -0.8,
    },

    info: {
        flex: 1,
    },

    name: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 18,
    },

    goal: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 13,
        lineHeight: 16,
    },

    // bigger than the circle, so it is easy to hit
    checkTouch: {
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        marginLeft: -6,
        marginRight: -6,
    },
}));
