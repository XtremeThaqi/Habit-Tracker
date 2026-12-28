import { View, useWindowDimensions } from "react-native";
import Svg, { Path, Text as SvgText } from "react-native-svg";
import Drop from "../Drop";
import Text from "../Text";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { formatDate, getDoneDays, isPlanned, months, today } from "../../utils/dates";

const WIDTH = 350;
const HEIGHT = 245;
const SIZE = 8;
const TINY = 3.2; // a day off

const getX = (day) => 34 + (day - 1) * 10.4;
const getY = (month) => 7 + month * 21;

// one row per month and one dot per day. All dots of a colour are one path, so it stays fast.
// only the dot of today is a View, because it moves
export default function YearDots({ habit }) {
    const { colors, fonts } = useLook().look;
    const s = useStyles();
    const width = useWindowDimensions().width - 40;
    const scale = width / WIDTH;
    const now = new Date();

    const year = now.getFullYear();
    const createdAt = new Date(habit.created_at);
    const created = formatDate(createdAt);
    const doneDays = getDoneDays(habit);
    const paths = { weak: "", missed: "", done: "", weakTiny: "", missedTiny: "" };
    const isOff = (date) => date >= created && !doneDays.has(date) && !isPlanned(habit, date);
    const todaySize = isOff(today()) ? TINY : SIZE;

    months.forEach((name, month) => {
        const dayCount = new Date(year, month + 1, 0).getDate();
        for (let day = 1; day <= dayCount; day++) {
            const date = formatDate(new Date(year, month, day));
            if (date === today()) continue;
            let color = "missed";
            if (doneDays.has(date)) color = "done";
            else if (date > today() || date < created) color = "weak";
            if (isOff(date)) color += "Tiny";
            paths[color] += `M${getX(day)} ${getY(month)}h0.01`;
        }
    });

    return (
        <>
            <View style={s.header}>
                <Text style={s.year}>{year}</Text>
                <Text style={s.started}>
                    Started in {createdAt.getFullYear() === year ? months[createdAt.getMonth()] : createdAt.getFullYear()}
                </Text>
            </View>

            <View>
                <Svg width={width} height={HEIGHT * scale} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                    {months.map((name, month) => (
                        <SvgText
                            key={name}
                            x={0}
                            y={11.5 + month * 21}
                            fill={colors.muted}
                            fontFamily={fonts.semibold}
                            fontSize={12}
                        >
                            {name[0]}
                        </SvgText>
                    ))}
                    {Object.keys(paths).filter((color) => paths[color]).map((color) => (
                        <Path
                            key={color}
                            d={paths[color]}
                            fill="none"
                            stroke={colors[color.replace("Tiny", "")]}
                            strokeWidth={color.endsWith("Tiny") ? TINY : SIZE}
                            strokeLinecap="round"
                        />
                    ))}
                </Svg>
                <Drop
                    habit={habit}
                    style={[s.today, doneDays.has(today()) && s.todayDone, {
                        left: (getX(now.getDate()) - todaySize / 2) * scale,
                        top: (getY(now.getMonth()) - todaySize / 2) * scale,
                        width: todaySize * scale,
                        height: todaySize * scale,
                    }]}
                />
            </View>
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    header: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        marginTop: 24,
        marginBottom: 14,
    },

    year: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 20,
    },

    today: {
        position: "absolute",
        borderRadius: SIZE,
        backgroundColor: colors.missed,
    },

    todayDone: {
        backgroundColor: colors.accent,
    },

    started: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
    },
}));
