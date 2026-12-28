import { Pressable } from "react-native";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { getNextDay } from "../utils/dates";
import { openPage } from "../utils/pages";

// one line under the habits of today, for a habit that has a day off
export default function RestRow({ habit }) {
    const { restLabel } = useLook().look;
    const s = useStyles();

    return (
        <Pressable style={s.row} onPress={() => openPage(`/details/${habit.id}`)} accessibilityRole="button">
            <Text style={s.name} numberOfLines={1}><Text style={s.label}>{restLabel}</Text> {habit.name}</Text>
            <Text style={s.text}>{getNextDay(habit)}</Text>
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
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 20,
    },

    label: {
        color: colors.text,
        fontFamily: fonts.semibold,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 20,
    },
}));
