import { View, useWindowDimensions } from "react-native";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import Bump from "../Bump";
import { useLook } from "../../context/LookContext";
import { getDailyStreaks } from "../../utils/dates";

export const MOUNTAIN_HEIGHT = 230; // from the flag of the highest day to the sheet, on a phone of 390
const LAST_X = 361;
const TOP = 68;
const BOTTOM = 210;
const flagPlace = { position: "absolute", transformOrigin: "bottom right" };

// the streak of each of the last 30 days. next = the next milestone
export default function Mountain({ habit, next }) {
    const { colors, fonts } = useLook().look;
    const { width } = useWindowDimensions();
    const scale = width / 390;
    const streaks = getDailyStreaks(habit, 30);
    const best = Math.max(...streaks);
    const bestDay = streaks.lastIndexOf(best);

    const highest = Math.max(best, 10); // so one day isn't already a high mountain
    const getX = (day) => (day * LAST_X) / 29;
    const getY = (streak) => BOTTOM - (streak / highest) * (BOTTOM - TOP);
    const line = streaks.map((streak, day) => `${getX(day).toFixed(1)} ${getY(streak).toFixed(1)}`).join("L");
    const todayY = getY(streaks[29]);

    // the text of the milestone needs a place of 6 days where the mountain is lower
    const nextY = next && getY(next);
    const nextDay = streaks.findIndex((_, day) =>
        day <= 20 && streaks.slice(day, day + 7).every((streak) => getY(streak) > nextY + 6)
        && (Math.abs(day + 3 - bestDay) > 7 || getY(best) > nextY + 20)
    );
    const showNext = next && nextY > 38 && nextDay !== -1;

    // the best day can be today, and then the text is next to the flag
    const bestIsToday = bestDay === 29;
    const bestX = bestIsToday ? 322 : Math.min(Math.max(getX(bestDay), 58), 340);
    let bestY = getY(best) - 16;
    if (showNext && bestY + 5 > nextY && bestY - 14 < nextY) bestY = nextY - 7;

    return (
        <View>
            <Svg width={width} height={(MOUNTAIN_HEIGHT + 28) * scale} viewBox={`0 0 390 ${MOUNTAIN_HEIGHT + 28}`}>
                {showNext && (
                    <>
                        <Path d={`M0 ${nextY}H390`} stroke={colors.missed} strokeDasharray="3 7" />
                        <SvgText
                            x={Math.max(20, getX(nextDay))}
                            y={nextY - 8}
                            fill={colors.muted}
                            fontFamily={fonts.regular}
                            fontSize={14}
                        >
                            {next} days
                        </SvgText>
                    </>
                )}

                <Path d={`M0 ${MOUNTAIN_HEIGHT + 28}L${line}V${MOUNTAIN_HEIGHT + 28}Z`} fill={colors.hill} />
                <Path d={`M${line}`} fill="none" stroke={colors.accent} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />

                {best > 0 && (
                    <SvgText
                        x={bestX}
                        y={bestY}
                        textAnchor={bestIsToday ? "end" : "middle"}
                        fill={colors.text}
                        fontFamily={fonts.bold}
                        fontSize={15}
                    >
                        Best, {best}
                    </SvgText>
                )}
                {best > 0 && !bestIsToday && (
                    <Circle cx={getX(bestDay)} cy={getY(best)} r={7} fill={colors.bg} stroke={colors.accent} strokeWidth={3} />
                )}
            </Svg>
            <Bump habit={habit} style={[flagPlace, { left: (LAST_X - 31) * scale, top: (todayY - 47) * scale }]}>
                <Svg width={34 * scale} height={48 * scale} viewBox={`${LAST_X - 31} ${todayY - 47} 34 48`}>
                    <Path d={`M${LAST_X} ${todayY}v-46`} stroke={colors.text} strokeWidth={3} />
                    <Path d={`M${LAST_X} ${todayY - 46}l-30 11l30 11Z`} fill={colors.accent} />
                </Svg>
            </Bump>
        </View>
    );
}
