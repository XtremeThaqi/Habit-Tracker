import { Pressable, View } from "react-native";
import { toCommand } from "./Prompt";
import useTicks from "./useTicks";
import Bump from "../Bump";
import Dots from "../Dots";
import Line from "../Line";
import Text from "../Text";
import { useHabits, useOnCheck } from "../../context/HabitContext";
import { useLook } from "../../context/LookContext";
import { useMinutesLeft } from "../../context/TimerContext";
import { createStyles } from "../../utils/createStyles";
import { isCompletedOnDate, today } from "../../utils/dates";
import { getCheckLabel, getPercent, getProgress, getType, isBig } from "../../utils/goals";
import { openPage } from "../../utils/pages";

const BLOCKS = 21;
const LEFT = 58; // for the check

// "[ ]", "[6/8]", "[62%]", "[>]" or "[x]"
function CheckText({ habit, done }) {
    const s = useStyles();
    const type = getType(habit);
    let text = "[ ]";
    if (type === "metric") text = `[${getProgress(habit)}/${habit.target}]`;
    if (isBig(habit)) text = `[${getPercent(habit)}]`;
    if (type === "timer") text = "[>]";
    if (done) text = "[x]";
    const size = Math.min(16, (LEFT - 8) / (text.length * 0.6)); // "[100/100]" gets smaller letters

    return (
        <Text
            style={[s.checkText, type !== "check" && s.goalText, done && s.green, { fontSize: size }]}
            allowFontScaling={false}
        >
            {text}
        </Text>
    );
}

// one block per day of the streak. After a tap they fill one after another
function Blocks({ habit }) {
    const { colors } = useLook().look;
    const [tick, fill] = useTicks(28);
    const count = Math.min(habit.streak, BLOCKS, tick);

    useOnCheck(({ id, done }) => {
        if (done && id === habit.id) fill(Math.min(habit.streak, BLOCKS));
    });

    return (
        <Dots
            colors={Array.from({ length: BLOCKS }, (_, i) => (i < count ? colors.accent : colors.faint))}
            height={8}
        />
    );
}

export default function HabitRow({ habit }) {
    const { completeHabit } = useHabits();
    const s = useStyles();
    const done = isCompletedOnDate(habit, today());
    const minutesLeft = useMinutesLeft(habit);

    const handleComplete = (event) => {
        event.stopPropagation();
        completeHabit(habit.id, event);
    };

    return (
        <Pressable style={s.row} onPress={() => openPage(`/details/${habit.id}`)}>
            <Line />
            <View style={s.top}>
                <View style={s.nameRow}>
                    <Text style={[s.name, done && s.doneName]} numberOfLines={1}>{toCommand(habit.name)}</Text>
                    {getType(habit) === "timer" && <Text style={s.minutes}>{minutesLeft ? `${minutesLeft}m left` : `${habit.target}m`}</Text>}
                </View>
                <Bump habit={habit}>
                    <Text style={[s.streak, habit.streak > 0 && s.green]}>{habit.streak}d</Text>
                </Bump>
            </View>
            <Blocks habit={habit} />

            <Pressable
                style={s.check}
                onPress={handleComplete}
                accessibilityRole="button"
                accessibilityLabel={getCheckLabel(habit, done)}
            >
                <Bump habit={habit} count style={s.checkBox}>
                    <CheckText habit={habit} done={done} />
                </Bump>
            </Pressable>
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        height: 59,
        justifyContent: "center",
        gap: 8,
        paddingLeft: LEFT,
    },

    top: {
        flexDirection: "row",
        gap: 12,
    },

    nameRow: {
        flex: 1,
        flexDirection: "row",
        alignItems: "baseline",
        gap: 10,
    },

    minutes: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 13,
    },

    name: {
        flexShrink: 1,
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
        width: 20 + LEFT,
        paddingTop: 11,
        paddingLeft: 20,
    },

    checkBox: {
        alignSelf: "flex-start",
    },

    checkText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        lineHeight: 20,
    },

    goalText: {
        color: colors.text,
    },
}));
