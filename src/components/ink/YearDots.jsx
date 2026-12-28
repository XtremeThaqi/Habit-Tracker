import { View, useWindowDimensions } from "react-native";
import Svg, { Path, Text as SvgText } from "react-native-svg";
import Text from "../Text";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { formatDate, getDoneDays, months, today } from "../../utils/dates";

const WIDTH = 350;
const HEIGHT = 245;

// one row per month and one dot per day. All dots of a colour are one path, so it stays fast
export default function YearDots({ habit }) {
    const { colors, fonts } = useLook().look;
    const s = useStyles();
    const width = useWindowDimensions().width - 40;

    const year = new Date().getFullYear();
    const createdAt = new Date(habit.created_at);
    const created = formatDate(createdAt);
    const doneDays = getDoneDays(habit);
    const paths = { weak: "", missed: "", done: "", accent: "" };

    months.forEach((name, month) => {
        const dayCount = new Date(year, month + 1, 0).getDate();
        for (let day = 1; day <= dayCount; day++) {
            const date = formatDate(new Date(year, month, day));
            let color = "missed";
            if (doneDays.has(date)) color = date === today() ? "accent" : "done";
            else if (date > today() || date < created) color = "weak";
            paths[color] += `M${34 + (day - 1) * 10.4} ${7 + month * 21}h0.01`;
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

            <Svg width={width} height={(width * HEIGHT) / WIDTH} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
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
                        stroke={colors[color]}
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                ))}
            </Svg>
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

    started: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
    },
}));
