import { View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, G, Path, Text as SvgText } from "react-native-svg";
import MapLines from "./MapLines";
import { MapTop } from "./PageTop";
import ScrollPage from "./ScrollPage";
import { getPath, getPoint } from "./trail";
import RoundButton from "../RoundButton";
import Screen from "../Screen";
import Text from "../Text";
import { bigMap } from "../../data/mapLines";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getTodayLabel, isCompletedOnDate, today } from "../../utils/dates";

const MAX_CAMPS = 8;

function getTitle(done, count) {
    if (done === 0) return "Base camp";
    if (done === count) return "At the summit";
    return `Camp ${done} of ${count}`;
}

function Header({ title }) {
    const s = useStyles();

    return (
        <>
            <View>
                <Text style={s.title}>{title}</Text>
                <Text style={s.date}>{getTodayLabel()}</Text>
            </View>
            <RoundButton icon="plus" label="New habit" onPress={() => router.push("/create")} />
        </>
    );
}

// from base camp, one camp per habit. You are at done / count of the way
function Trail({ done, count }) {
    const { colors, fonts } = useLook().look;
    const camps = count > MAX_CAMPS ? [] : Array.from({ length: count - 1 }, (_, i) => i + 1);
    const start = getPoint(0);
    const here = getPoint(done / count);
    const summit = getPoint(1);

    return (
        <>
            {done < count && (
                <Path
                    d={getPath(done / count, 1)}
                    fill="none"
                    stroke={colors.accent}
                    strokeWidth={3}
                    strokeDasharray="2 9"
                    strokeLinecap="round"
                />
            )}
            {done > 0 && (
                <Path
                    d={getPath(0, done / count)}
                    fill="none"
                    stroke={colors.accent}
                    strokeWidth={4}
                    strokeLinecap="round"
                />
            )}

            <Circle cx={start.x} cy={start.y} r={9.5} fill={colors.accent} />
            {[...camps, count].map((camp) => {
                const { x, y } = getPoint(camp / count);
                return (
                    <Circle
                        key={camp}
                        cx={x}
                        cy={y}
                        r={8}
                        fill={camp <= done ? colors.accent : colors.bg}
                        stroke={colors.accent}
                        strokeWidth={3}
                    />
                );
            })}
            <Circle cx={here.x} cy={here.y} r={13.5} fill={colors.accent} />

            <SvgText x={summit.x + 20} y={summit.y + 6} fill={colors.text} fontFamily={fonts.bold} fontSize={15}>
                Summit
            </SvgText>
            <SvgText
                x={here.x + 20}
                y={Math.min(here.y + 26, 318)} // at the start it stays above the sheet
                fill={colors.accent}
                fontFamily={fonts.bold}
                fontSize={15}
            >
                You are here
            </SvgText>
        </>
    );
}

export default function HabitsPage({ habits, children }) {
    const s = useStyles();
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const done = habits.filter((habit) => isCompletedOnDate(habit, today())).length;
    const title = getTitle(done, habits.length);

    if (habits.length === 0) return <Screen top={<MapTop><Header title={title} /></MapTop>}>{children}</Screen>;

    // the numbers of the map are for a phone of 390
    const scale = width / 390;
    const mapTop = insets.top - 21;
    const height = mapTop + 326 * scale;

    return (
        <ScrollPage
            height={height}
            bottomSpace={110}
            top={
                <>
                    <Svg width={width} height={height + 30} style={s.map}>
                        <G transform={`translate(0 ${mapTop}) scale(${scale})`}>
                            <MapLines map={bigMap} />
                            <Trail done={done} count={habits.length} />
                        </G>
                    </Svg>
                    <View style={[s.header, { top: insets.top + 9 }]}><Header title={title} /></View>
                </>
            }
        >
            <View style={s.rows}>{children}</View>
        </ScrollPage>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    map: {
        position: "absolute",
        top: 0,
        left: 0,
    },

    header: {
        position: "absolute",
        left: 20,
        right: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    title: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: 32,
        lineHeight: 36,
        letterSpacing: -0.8,
    },

    date: {
        color: colors.soft,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 21,
    },

    rows: {
        paddingTop: 14,
    },
}));
