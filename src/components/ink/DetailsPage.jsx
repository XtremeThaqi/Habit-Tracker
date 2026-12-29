import { ScrollView, View } from "react-native";
import YearDots from "./YearDots";
import BottomButton from "../BottomButton";
import Bump from "../Bump";
import HabitIcon from "../HabitIcon";
import RoundButton from "../RoundButton";
import Screen from "../Screen";
import Text from "../Text";
import TodayButton from "../TodayButton";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getBestStreak, getDoneDays } from "../../utils/dates";
import { getPlanText } from "../../utils/goals";

// a long name or a long word gets smaller letters
function getNameSize(name) {
    const longestWord = Math.max(...name.split(" ").map((word) => word.length));
    if (name.length > 40 || longestWord > 20) return "smallName";
    if (name.length > 22 || longestWord > 13) return "mediumName";
    return "bigName";
}

// with a habit the number jumps when the habit is done
function Stat({ value, label, first, accent, habit }) {
    const s = useStyles();
    const number = <Text style={[s.value, accent && s.accent]} allowFontScaling={false}>{value}</Text>;

    return (
        <View style={[s.stat, first && s.firstStat]}>
            {habit ? <Bump habit={habit} style={s.bump}>{number}</Bump> : number}
            <Text style={s.label}>{label}</Text>
        </View>
    );
}

export default function DetailsPage({ habit, onBack, onEdit }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const year = String(new Date().getFullYear());
    const plan = getPlanText(habit);
    const thisYear = [...getDoneDays(habit)].filter((date) => date.startsWith(year)).length;

    return (
        <Screen>
            <View style={s.header}>
                <RoundButton icon="chevron-left" label="Back" onPress={onBack} />
                <HabitIcon habit={habit} size={32} color={colors.accent} />
                <RoundButton icon="pencil-outline" label="Edit habit" onPress={onEdit} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                <Text style={[s.name, s[getNameSize(habit.name)]]} numberOfLines={2}>{habit.name}</Text>
                {plan && <Text style={s.plan}>{plan}</Text>}
                <View style={s.stats}>
                    <Stat value={habit.streak} label="Streak" first accent={habit.streak > 0} habit={habit} />
                    <Stat value={getBestStreak(habit)} label="Best" />
                    <Stat value={thisYear} label="This year" />
                </View>
                <YearDots habit={habit} />
            </ScrollView>

            <BottomButton><TodayButton habit={habit} /></BottomButton>
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 10,
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: 12,
    },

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

    plan: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 21,
        marginBottom: 4,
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

    bump: {
        alignSelf: "flex-start",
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
