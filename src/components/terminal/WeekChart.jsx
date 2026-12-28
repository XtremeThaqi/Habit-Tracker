import { View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import Text from "../Text";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getCurrentWeek, today } from "../../utils/dates";

const WIDTH = 350;
const HEIGHT = 86;
const GAP = 4;
const DAY = 38;
const STEP = (WIDTH - DAY) / 6;

// one block per habit, with many habits it stops at 8 blocks
export default function WeekChart({ habits }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const width = useWindowDimensions().width - 40;
    const week = getCurrentWeek(habits);
    const done = week.reduce((sum, day) => sum + day.done, 0);
    const total = week.reduce((sum, day) => sum + day.total, 0);
    const count = Math.min(8, habits.length);
    const block = (HEIGHT - (count - 1) * GAP) / count;
    const paths = { on: "", off: "" };

    week.forEach((day, i) => {
        // full only when everything was done, and never empty when something was
        const part = day.total ? day.done / day.total : 0;
        const filled = part === 1 ? count : Math.min(count - 1, Math.ceil(part * count));
        for (let n = 0; n < count; n++) {
            const y = HEIGHT - block - n * (block + GAP);
            paths[n < filled ? "on" : "off"] += `M${i * STEP} ${y}h${DAY}v${block}h-${DAY}z`;
        }
    });

    return (
        <>
            <View style={s.header}>
                <Text style={s.title}>This week</Text>
                <Text style={s.sum}>{done} of {total} done</Text>
            </View>

            <Svg width={width} height={(width * HEIGHT) / WIDTH} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                <Path d={paths.off} fill={colors.faint} />
                <Path d={paths.on} fill={colors.accent} />
            </Svg>

            <View style={s.letters}>
                {week.map((day) => (
                    <Text key={day.date} style={[s.letter, day.date === today() && s.today]}>
                        {day.label}{day.date > today() ? "" : day.done}
                    </Text>
                ))}
            </View>
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    header: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        marginBottom: 14,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 15,
    },

    sum: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
    },

    letters: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 8,
    },

    letter: {
        width: 38,
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 18,
        textAlign: "center",
    },

    today: {
        color: colors.text,
    },
}));
