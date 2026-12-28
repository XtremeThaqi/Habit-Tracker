import { useState } from "react";
import Prompt, { toCommand } from "./Prompt";
import useTicks from "./useTicks";
import Text from "../Text";
import { useHabits, useOnCheck } from "../../context/HabitContext";
import { createStyles } from "../../utils/createStyles";
import { inDays } from "../../utils/dates";
import { getCountText } from "../../utils/goals";

// the last line of Habits. After a tap it types the command, and the answer shows above it
export default function CommandLine() {
    const s = useStyles();
    const { habits, lastCheck } = useHabits();
    const [line, setLine] = useState(null);
    const [tick, type] = useTicks(34);
    const isTyping = tick !== Infinity;

    useOnCheck(({ id, done, added }) => {
        const habit = habits.find((habit) => habit.id === id);
        let command = "undo";
        let answer = "ok, open again";
        if (added) [command, answer] = ["log", getCountText(habit)];
        if (done) [command, answer] = ["done", `ok, ${inDays(habit.streak)} in a row`];
        command += ` ${toCommand(habit.name)}`;
        setLine({ command, answer });
        type(command.length + 10); // the whole command stays for a moment
    });

    return (
        <>
            {line && lastCheck && !isTyping && <Text style={s.answer} numberOfLines={1}>{line.answer}</Text>}
            <Prompt command={isTyping ? line.command.slice(0, tick) : "add"} cursor />
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    // in the space above the line, so nothing moves
    answer: {
        position: "absolute",
        top: -5,
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 20,
    },
}));
