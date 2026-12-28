import { Text, View } from "react-native";
import { createStyles } from "../utils/createStyles";
import { getBestStreak, getDoneDays } from "../utils/dates";

// a long name or a long word gets smaller letters
function getNameSize(name) {
    const longestWord = Math.max(...name.split(" ").map((word) => word.length));
    if (name.length > 40 || longestWord > 20) return "smallName";
    if (name.length > 22 || longestWord > 13) return "mediumName";
    return "bigName";
}

function Stat({ value, label, first, accent }) {
    const s = useStyles();

    return (
        <View style={[s.stat, first && s.firstStat]}>
            <Text style={[s.value, accent && s.accent]} allowFontScaling={false}>{value}</Text>
            <Text style={s.label}>{label}</Text>
        </View>
    );
}

export default function DetailsTop({ habit }) {
    const s = useStyles();
    const year = String(new Date().getFullYear());
    const thisYear = [...getDoneDays(habit)].filter((date) => date.startsWith(year)).length;

    return (
        <>
            <Text style={[s.name, s[getNameSize(habit.name)]]} numberOfLines={2}>{habit.name}</Text>
            <View style={s.stats}>
                <Stat value={habit.streak} label="Streak" first accent={habit.streak > 0} />
                <Stat value={getBestStreak(habit)} label="Best" />
                <Stat value={thisYear} label="This year" />
            </View>
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    name: {
        color: colors.text,
        fontFamily: fonts.bold,
        marginTop: 12,
        paddingVertical: 8, // iOS cuts the letters without this
    },

    bigName: {
        fontSize: 46,
        lineHeight: 46,
        letterSpacing: -2,
    },

    mediumName: {
        fontSize: 32,
        lineHeight: 36,
        letterSpacing: -1.3,
    },

    smallName: {
        fontSize: 24,
        lineHeight: 28,
        letterSpacing: -1,
    },

    stats: {
        flexDirection: "row",
        marginTop: 14,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: colors.line,
    },

    stat: {
        width: "33.33%",
        paddingVertical: 14,
        paddingLeft: 16,
        borderLeftWidth: 1,
        borderLeftColor: colors.line,
    },

    firstStat: {
        paddingLeft: 0,
        borderLeftWidth: 0,
    },

    value: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 40,
        letterSpacing: -2,
        marginVertical: -4,
    },

    accent: {
        color: colors.accent,
    },

    label: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 18,
    },
}));
