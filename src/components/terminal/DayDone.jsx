import { useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useAnimatedReaction } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { toCommand } from "./Prompt";
import Rain from "./Rain";
import Button from "../Button";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { inDays } from "../../utils/dates";
import { useClock } from "../../utils/motion";

const MAX_HABITS = 8;
const RAIN = 1300;
const LETTER = 9.6; // the width of one letter

// "gym............... ok", as wide as the longest name if there is space
function getHabitLines(habits, columns) {
    const names = habits.slice(0, MAX_HABITS).map((habit) => toCommand(habit.name).slice(0, columns - 6));
    const length = Math.max(18, ...names.map((name) => name.length + 3));
    const lines = names.map((name) => `${name.padEnd(length, ".")} ok`);
    if (habits.length > MAX_HABITS) lines.push(`... and ${habits.length - MAX_HABITS} more`);
    return lines;
}

// green rain, and then the answer of a command line by line
export default function DayDone({ habits, streak, ended, onEnd, onClose }) {
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const { width, height } = useWindowDimensions();
    const [shown, setShown] = useState(0);

    const count = habits.length;
    const lines = [
        { text: "$ habit check --all", style: s.green },
        ...getHabitLines(habits, Math.floor((width - 40) / LETTER)).map((text) => ({ text })),
        { text: " " },
        { text: `${count} of ${count} done, no errors`, style: s.bold },
        { text: `longest streak: ${inDays(streak)}`, style: s.green },
        { text: "exit 0", style: s.green },
    ];

    const step = Math.min(190, 2000 / lines.length);
    const clock = useClock(RAIN + lines.length * step, ended, onEnd);

    useAnimatedReaction(
        () => Math.ceil((clock.value - RAIN) / step),
        (line, before) => {
            if (line !== before) scheduleOnRN(setShown, line);
        }
    );

    return (
        <View style={s.screen}>
            <Rain clock={clock} />
            <View style={[s.lines, { top: height * 0.178 }]}>
                {lines.slice(0, Math.max(0, shown)).map((line, i) => (
                    <Text key={i} style={[s.line, line.style]} allowFontScaling={false}>{line.text}</Text>
                ))}
            </View>
            {ended && <Button title="Close" style={[s.close, { bottom: Math.max(bottom, 26) }]} onPress={onClose} />}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    screen: {
        flex: 1,
        backgroundColor: colors.bg,
    },

    lines: {
        position: "absolute",
        left: 20,
        right: 0,
    },

    line: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 30,
    },

    green: {
        color: colors.accent,
    },

    bold: {
        color: colors.accent,
        fontFamily: fonts.bold,
    },

    close: {
        position: "absolute",
        left: 20,
        right: 20,
    },
}));
