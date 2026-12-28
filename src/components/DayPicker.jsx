import { Pressable, View } from "react-native";
import Text from "./Text";
import { createStyles } from "../utils/createStyles";
import { getDaysText, weekLetters } from "../utils/dates";

// days is a list like [1, 3, 5], 1 = Monday. The last day can't be turned off
export default function DayPicker({ days, onChange }) {
    const s = useStyles();

    const toggle = (day) => {
        const newDays = days.includes(day) ? days.filter((other) => other !== day) : [...days, day].sort();
        if (newDays.length > 0) onChange(newDays);
    };

    return (
        <View style={s.row}>
            {weekLetters.map((letter, i) => {
                const day = i + 1;
                const chosen = days.includes(day);
                return (
                    <Pressable
                        key={day}
                        style={[s.day, chosen && s.chosen]}
                        onPress={() => toggle(day)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: chosen }}
                        accessibilityLabel={getDaysText([day], true)}
                    >
                        <Text style={[s.letter, chosen && s.chosenLetter]}>{letter}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, card, buttonRadius }) => ({
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    day: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        ...card,
        borderRadius: Math.min(buttonRadius, 22),
        borderWidth: 1,
        borderColor: colors.line,
    },

    chosen: {
        backgroundColor: colors.done,
        borderColor: colors.done,
    },

    letter: {
        color: colors.muted,
        fontFamily: fonts.bold,
        fontSize: 16,
    },

    chosenLetter: {
        color: colors.onDone,
    },
}));
