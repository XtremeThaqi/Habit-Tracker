import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { G } from "react-native-svg";
import MapLines from "./MapLines";
import { MapTop } from "./PageTop";
import ScrollPage from "./ScrollPage";
import TrailMap from "./TrailMap";
import RestRow from "../RestRow";
import RoundButton from "../RoundButton";
import Screen from "../Screen";
import Text from "../Text";
import { bigMap } from "../../data/mapLines";
import { createStyles } from "../../utils/createStyles";
import { getTodayLabel, isCompletedOnDate, isPlanned, today } from "../../utils/dates";
import { openPage } from "../../utils/pages";

function getTitle(done, count) {
    if (count === 0) return "Rest day";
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
            <RoundButton icon="plus" label="New habit" onPress={() => openPage("/create")} />
        </>
    );
}

export default function HabitsPage({ habits, children }) {
    const s = useStyles();
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const planned = habits.filter((habit) => isPlanned(habit));
    const resting = habits.filter((habit) => !isPlanned(habit));
    const done = planned.filter((habit) => isCompletedOnDate(habit, today())).length;
    const title = getTitle(done, planned.length);

    if (habits.length === 0) return <Screen top={<MapTop><Header title="Base camp" /></MapTop>}>{children}</Screen>;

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
                        </G>
                    </Svg>
                    {/* on a rest day you stay at base camp */}
                    <TrailMap done={done} count={planned.length || 1} top={mapTop} />
                    <View style={[s.header, { top: insets.top + 9 }]}><Header title={title} /></View>
                </>
            }
        >
            <View style={s.rows}>
                {children}
                {resting.map((habit) => <RestRow key={habit.id} habit={habit} />)}
            </View>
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
