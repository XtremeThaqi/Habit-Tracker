import { View } from "react-native";
import { useDerivedValue, useReducedMotion } from "react-native-reanimated";
import WeekBars from "./WeekBars";
import CountUp from "../CountUp";
import Text from "../Text";
import Up from "../Up";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getDateRange } from "../../utils/dates";
import { getPart, useClock } from "../../utils/motion";

function getCompareText(more) {
    if (more > 0) return `That is ${more} more than the week before.`;
    if (more < 0) return `That is ${-more} less than the week before.`;
    return "The same as the week before.";
}

// page 1: how much was done, and the days
export default function WeekCount({ week, top }) {
    const { colors, week: { barOpacity } } = useLook().look;
    const s = useStyles();
    const clock = useClock(1100, useReducedMotion());
    const grow = useDerivedValue(() => getPart(clock.value, 0, 900));
    const { title, days, done, total, more } = week;

    let text = `${done === 1 ? "habit" : "habits"} done out of ${total}.`;
    let compare = more === null ? null : getCompareText(more);
    if (done === 0) {
        text = "habits done";
        compare = "A new week is a new start.";
    }

    return (
        <View style={[s.page, { top: top + 103 }]}>
            <Up clock={clock} delay={0} style={s.top}>
                <Text style={s.title}>{title}</Text>
                <Text style={s.dates}>{getDateRange(days[0].date, days[6].date)}</Text>
            </Up>
            <Text style={s.number} allowFontScaling={false}><CountUp value={done} grow={grow} /></Text>
            <Up clock={clock} delay={200} style={s.texts}>
                <Text style={s.text}>{text}</Text>
                {compare && <Text style={[s.text, s.compare]}>{compare}</Text>}
            </Up>
            <WeekBars week={week} height={150} gap={8} radius={8} color={colors.done} opacity={barOpacity} clock={clock} step={70} />
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    page: {
        position: "absolute",
        left: 20,
        right: 20,
        pointerEvents: "none", // the taps are for the page behind it
    },

    top: {
        flexDirection: "row",
        flexWrap: "wrap", // for very large letters on the phone
        alignItems: "baseline",
        columnGap: 10,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.chip,
        fontSize: 22,
        lineHeight: 28,
    },

    dates: {
        color: colors.muted,
        fontFamily: fonts.medium,
        fontSize: sizes.small,
    },

    // iOS cuts numbers when lineHeight is smaller than the font, so the margins make it tight
    number: {
        color: colors.done,
        fontFamily: fonts.heavy,
        fontVariant: ["tabular-nums"],
        fontSize: 190,
        lineHeight: 228,
        letterSpacing: -11.4,
        marginVertical: -24,
    },

    texts: {
        marginBottom: 44,
    },

    text: {
        color: colors.text,
        fontFamily: fonts.chip,
        fontSize: 24,
        lineHeight: 32,
    },

    compare: {
        color: colors.muted,
    },
}));
