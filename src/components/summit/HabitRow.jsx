import { Pressable } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Bump from "../Bump";
import Check from "../Check";
import Text from "../Text";
import { useHabits } from "../../context/HabitContext";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { isCompletedOnDate, today } from "../../utils/dates";

export default function HabitRow({ habit }) {
    const { completeHabit } = useHabits();
    const { colors } = useLook().look;
    const s = useStyles();
    const done = isCompletedOnDate(habit, today());

    const handleComplete = (event) => {
        event.stopPropagation();
        completeHabit(habit.id, event);
    };

    return (
        <Pressable style={s.row} onPress={() => router.push(`/details/${habit.id}`)}>
            <Bump habit={habit}>
                <Text style={[s.streak, done && s.doneStreak, habit.streak > 99 && s.longStreak]} allowFontScaling={false}>
                    {habit.streak}
                </Text>
            </Bump>
            <MaterialCommunityIcons name={habit.emoji} size={26} color={done ? colors.text : colors.muted} />
            <Text style={s.name} numberOfLines={1}>{habit.name}</Text>

            <Pressable
                style={s.checkTouch}
                onPress={handleComplete}
                accessibilityRole="button"
                accessibilityLabel={`${done ? "Undo" : "Complete"} ${habit.name}`}
            >
                <Check habit={habit} done={done} size={34} iconSize={21} />
            </Pressable>
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        height: 71,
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

    name: {
        flex: 1,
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
        marginLeft: -7,
        marginRight: -7,
    },
}));
