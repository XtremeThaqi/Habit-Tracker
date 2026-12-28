import { Pressable } from "react-native";
import { router } from "expo-router";
import { toCommand } from "./Prompt";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { getNextDay } from "../../utils/dates";

// "# not today: gym" and "next mon", like a comment in a script
export default function RestRow({ habit }) {
    const s = useStyles();
    const next = getNextDay(habit);

    return (
        <Pressable style={s.row} onPress={() => router.push(`/details/${habit.id}`)} accessibilityRole="button">
            <Text style={[s.text, s.name]} numberOfLines={1}># not today: {toCommand(habit.name)}</Text>
            <Text style={s.text}>{next === "Tomorrow" ? next : `next ${next.slice(0, 3)}`}</Text>
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
    },

    name: {
        flexShrink: 1,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 19,
    },
}));
