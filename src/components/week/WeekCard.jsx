import { View } from "react-native";
import WeekBars from "./WeekBars";
import Text from "../Text";
import { useAuth } from "../../context/AuthContext";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { inDays } from "../../utils/dates";

// the week on a card. It has a fixed size, because it is also on the picture
export default function WeekCard({ week, clock }) {
    const look = useLook().look.week;
    const s = useStyles();
    const { user } = useAuth();
    const { number, done, total, strongest, longestStreak } = week;
    const name = user?.name.trim().split(/\s+/)[0];
    const size = look.count * Math.min(1, 5 / `${done}/${total}`.length); // "112/140" gets smaller letters

    return (
        <View style={s.card}>
            <Text style={s.title} numberOfLines={1}>Week {number}{name && `, ${name}`}</Text>
            <View>
                <Text
                    style={[s.count, { fontSize: size, lineHeight: size * 1.2, letterSpacing: size * -0.055 }]}
                    allowFontScaling={false}
                >
                    {done}<Text style={s.slash}>/</Text>{total}
                </Text>
                <Text style={s.text} numberOfLines={3}>Best habit: {strongest.habit.name}</Text>
                <Text style={s.text}>Longest streak: {inDays(longestStreak)}</Text>
            </View>
            <WeekBars
                week={week}
                height={90}
                gap={6}
                radius={6}
                color={look.cardBar}
                opacity={look.cardBarOpacity}
                clock={clock}
                step={60}
            />
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, week }) => ({
    card: {
        ...week.card,
        width: 302,
        height: 470,
        justifyContent: "space-between",
        paddingVertical: 26,
        paddingHorizontal: 24,
    },

    title: {
        color: week.cardText,
        fontFamily: fonts.chip,
        fontSize: 17,
    },

    count: {
        color: week.cardText,
        fontFamily: fonts.heavy,
        marginRight: -10, // iOS cuts the last number without this
    },

    slash: {
        color: colors.accent,
    },

    text: {
        color: week.cardText,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 25,
        opacity: 0.85,
    },
}));
