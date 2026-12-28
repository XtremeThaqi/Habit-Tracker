import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { toCommand } from "./Prompt";
import Dots from "../Dots";
import Line from "../Line";
import Text from "../Text";
import { useHabits } from "../../context/HabitContext";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { isCompletedOnDate, today } from "../../utils/dates";

const BLOCKS = 21;

export default function HabitRow({ habit }) {
    const { completeHabit } = useHabits();
    const { colors } = useLook().look;
    const s = useStyles();
    const done = isCompletedOnDate(habit, today());

    const handleComplete = (event) => {
        event?.stopPropagation?.();
        completeHabit(habit.id);
    };

    return (
        <Pressable style={s.row} onPress={() => router.push(`/details/${habit.id}`)}>
            <Line />
            <View style={s.top}>
                <Text style={[s.name, done && s.doneName]} numberOfLines={1}>{toCommand(habit.name)}</Text>
                <Text style={[s.streak, habit.streak > 0 && s.green]}>{habit.streak}d</Text>
            </View>
            <Dots
                colors={Array.from({ length: BLOCKS }, (_, i) => (i < habit.streak ? colors.accent : colors.faint))}
                height={8}
            />

            <Pressable
                style={s.check}
                onPress={handleComplete}
                accessibilityRole="button"
                accessibilityLabel={`${done ? "Undo" : "Complete"} ${habit.name}`}
            >
                <Text style={[s.checkText, done && s.green]}>{done ? "[x]" : "[ ]"}</Text>
            </Pressable>
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        height: 63,
        justifyContent: "center",
        gap: 8,
        paddingLeft: 44,
    },

    top: {
        flexDirection: "row",
        gap: 12,
    },

    name: {
        flex: 1,
        color: colors.soft,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 20,
    },

    doneName: {
        color: colors.text,
    },

    streak: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 20,
    },

    green: {
        color: colors.accent,
    },

    // as high as the row and to the edge of the phone, so it is easy to hit
    check: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: -20,
        width: 60,
        paddingTop: 13,
        paddingLeft: 20,
    },

    checkText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 20,
    },
}));
