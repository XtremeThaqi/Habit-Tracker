import { View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import Bump from "../Bump";
import Text from "../Text";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { formatDate, getDoneDays, getLastWeeks, isPlanned, today } from "../../utils/dates";

const WEEKS = 22;
const WIDTH = 350;
const HEIGHT = 104.5;
const SIZE = 11.5;
const TINY = 4.5; // nothing was planned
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
    const isOne = habits.length === 1;
    const days = habits.map((habit) => ({ habit, created: formatDate(habit.created_at), done: getDoneDays(habit) }));
    const paths = ["", "", "", ""];
    let tiny = "";

    getLastWeeks(WEEKS).forEach((week, column) => {
        week.forEach((date, row) => {
            if (date > today()) return;
            const existing = days.filter((habit) => habit.created <= date);
            // one habit alone is green also when it was done on a day off
            const planned = existing.filter((day) => isPlanned(day.habit, date) || (isOne && day.done.has(date)));
            const done = planned.filter((day) => day.done.has(date)).length;
            const level = getLevel(done, planned.length);
            const isOff = existing.length > 0 && planned.length === 0;
            const size = isOff ? TINY : SIZE;
            const space = (SIZE - size) / 2;
            if (date === today()) {
                todayBlock = {
                    left: (column * STEP_X + space) * scale,
                    top: (row * STEP_Y + space) * scale,
                    width: size * scale,
                    height: size * scale,
                    backgroundColor: isOff ? colors.missed : colors.levels[level],
                };
                return;
            }
            if (isOff) {
                tiny += `M${(column * STEP_X + space).toFixed(1)} ${row * STEP_Y + space}h${TINY}v${TINY}h-${TINY}z`;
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
                    <Path d={tiny} fill={colors.missed} />
                    {paths.map((d, level) => d && <Path key={level} d={d} fill={colors.levels[level]} />)}
                </Svg>
                <Bump habit={isOne ? habits[0] : null} size={1.6} style={[s.today, todayBlock]} />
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
