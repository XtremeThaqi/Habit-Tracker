import { View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import Bump from "../Bump";
import Text from "../Text";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { formatDate, getDoneDays, getLastWeeks, today } from "../../utils/dates";

const WEEKS = 22;
const WIDTH = 350;
const HEIGHT = 104.5;
const SIZE = 11.5;
const STEP_X = (WIDTH - SIZE) / (WEEKS - 1);
const STEP_Y = 15.5;

// the green is stronger when more of the habits were done that day
function getLevel(done, total) {
    if (done === 0) return 0;
    if (done === total) return 3;
    return done / total < 0.5 ? 1 : 2;
}

// one column per week. All days of a colour are one path, only today is a View because it jumps
export default function Weeks({ habits, title }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const width = useWindowDimensions().width - 40;
    const scale = width / WIDTH;
    let todayBlock = null;
    const days = habits.map((habit) => ({ created: formatDate(habit.created_at), done: getDoneDays(habit) }));
    const paths = ["", "", "", ""];

    getLastWeeks(WEEKS).forEach((week, column) => {
        week.forEach((date, row) => {
            if (date > today()) return;
            const existing = days.filter((habit) => habit.created <= date);
            const done = existing.filter((habit) => habit.done.has(date)).length;
            const level = getLevel(done, existing.length);
            if (date === today()) {
                todayBlock = {
                    left: column * STEP_X * scale,
                    top: row * STEP_Y * scale,
                    width: SIZE * scale,
                    height: SIZE * scale,
                    backgroundColor: colors.levels[level],
                };
                return;
            }
            const x = (column * STEP_X + 2).toFixed(1);
            paths[level] +=
                `M${x} ${row * STEP_Y}h7.5q2 0 2 2v7.5q0 2 -2 2h-7.5q-2 0 -2 -2v-7.5q0 -2 2 -2z`;
        });
    });

    return (
        <>
            <Text style={s.title}>{title}</Text>
            <View>
                <Svg width={width} height={HEIGHT * scale} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                    {paths.map((d, level) => d && <Path key={level} d={d} fill={colors.levels[level]} />)}
                </Svg>
                <Bump habit={habits.length === 1 ? habits[0] : null} size={1.6} style={[s.today, todayBlock]} />
            </View>
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    title: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 18,
        marginBottom: 12,
    },

    today: {
        position: "absolute",
        borderRadius: 2,
    },
}));
