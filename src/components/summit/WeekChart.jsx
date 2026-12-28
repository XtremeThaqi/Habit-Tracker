import { Fragment } from "react";
import { View, useWindowDimensions } from "react-native";
import { Easing, useDerivedValue } from "react-native-reanimated";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import Reveal from "../Reveal";
import Text from "../Text";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getCurrentWeek, today } from "../../utils/dates";

const FIRST_X = 18;
const STEP = 52.3;
const TOP = 38;
const BOTTOM = 116;
const easeOut = Easing.out(Easing.cubic);

// the week is a line. Future days and days with nothing planned have only their letter
export default function WeekChart({ habits, grow }) {
    const { colors, fonts } = useLook().look;
    const s = useStyles();
    const width = useWindowDimensions().width - 40;
    const week = getCurrentWeek(habits).map((day, i) => ({
        ...day,
        x: FIRST_X + i * STEP,
        y: BOTTOM - 2 - (day.total ? day.done / day.total : 0) * (BOTTOM - 2 - TOP),
    }));
    const past = week.filter((day) => day.date <= today() && day.total > 0);
    const done = week.reduce((sum, day) => sum + day.done, 0);
    const total = week.reduce((sum, day) => sum + day.total, 0);
    const line = past.map(({ x, y }) => `${x} ${y}`).join("L");
    const lastX = past.length > 0 ? past[past.length - 1].x : 0;
    const size = { width, height: (width * 140) / 350, viewBox: "0 0 350 140" };
    const part = useDerivedValue(() => easeOut(grow.value));

    return (
        <>
            <View style={s.header}>
                <Text style={s.title}>This week</Text>
                <Text style={s.sum}>{done} of {total} done</Text>
            </View>

            <View>
                <Svg {...size}>
                    {week.map((day) => (
                        <SvgText
                            key={day.date}
                            x={day.x}
                            y={136}
                            textAnchor="middle"
                            fill={colors.muted}
                            fontFamily={fonts.regular}
                            fontSize={14}
                        >
                            {day.label}
                        </SvgText>
                    ))}
                </Svg>
                <Reveal part={part} from="left" style={s.line}>
                    <Svg {...size}>
                        {line && <Path d={`M0 ${BOTTOM}L${line}L${lastX + 18} ${BOTTOM}Z`} fill={colors.hill} />}
                        <Path d={line && `M${line}`} fill="none" stroke={colors.accent} strokeWidth={4} strokeLinejoin="round" />
                        {past.map((day) => (
                            <Fragment key={day.date}>
                                <Circle
                                    cx={day.x}
                                    cy={day.y}
                                    r={7}
                                    fill={day.date === today() ? colors.accent : colors.sheet}
                                    stroke={colors.accent}
                                    strokeWidth={3}
                                />
                                <SvgText
                                    x={day.x}
                                    y={day.y - 14}
                                    textAnchor="middle"
                                    fill={colors.text}
                                    fontFamily={fonts.bold}
                                    fontSize={15}
                                >
                                    {day.done}
                                </SvgText>
                            </Fragment>
                        ))}
                    </Svg>
                </Reveal>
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
        fontFamily: fonts.bold,
        fontSize: 17,
    },

    sum: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
    },

    line: {
        position: "absolute",
        top: 0,
        left: 0,
    },
}));
