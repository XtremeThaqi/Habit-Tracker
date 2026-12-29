import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Mountain, { MOUNTAIN_HEIGHT } from "./Mountain";
import ScrollPage from "./ScrollPage";
import BottomButton from "../BottomButton";
import Bump from "../Bump";
import HabitIcon from "../HabitIcon";
import RoundButton from "../RoundButton";
import Text from "../Text";
import TodayButton from "../TodayButton";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { milestones } from "../../utils/dates";
import { getPlanText } from "../../utils/goals";
import { withComma } from "../../utils/numbers";

// a long name or a long word gets smaller letters
function getNameSize(name) {
    const longestWord = Math.max(...name.split(" ").map((word) => word.length));
    if (name.length > 40 || longestWord > 24) return "smallName";
    if (name.length > 20 || longestWord > 16) return "mediumName";
    return "bigName";
}

function InfoRow({ label, value }) {
    const s = useStyles();

    return (
        <View style={s.infoRow}>
            <Text style={s.infoLabel}>{label}</Text>
            <Text style={s.infoValue}>{value}</Text>
        </View>
    );
}

export default function DetailsPage({ habit, onBack, onEdit }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { top } = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const { streak } = habit;
    const plan = getPlanText(habit);
    const next = milestones.find((milestone) => milestone > streak);
    const left = next - streak;

    return (
        <ScrollPage
            height={top + 127 + MOUNTAIN_HEIGHT * (width / 390)}
            bottomSpace={12}
            top={
                <>
                    <View style={[s.mountain, { top: top + 127 }]}><Mountain habit={habit} next={next} /></View>
                    <View style={[s.header, { top: top + 9 }]}>
                        <RoundButton icon="chevron-left" label="Back" onPress={onBack} />
                        <HabitIcon habit={habit} size={32} color={colors.accent} />
                        <RoundButton icon="pencil-outline" label="Edit habit" onPress={onEdit} />
                    </View>
                    <View style={[s.names, { top: top + 65 }]}>
                        <Text style={[s.name, s[getNameSize(habit.name)]]} numberOfLines={2}>{habit.name}</Text>
                        {plan && <Text style={s.plan} numberOfLines={1}>{plan}</Text>}
                    </View>
                </>
            }
            footer={<BottomButton><TodayButton habit={habit} /></BottomButton>}
        >
            <View style={s.streak}>
                <Bump habit={habit} size={1.12}>
                    <Text style={[s.number, streak === 0 && s.zero, streak > 99 && s.longNumber]} allowFontScaling={false}>{streak}</Text>
                </Bump>
                <View style={s.info}>
                    <Text style={s.climbing}>
                        {streak === 0 ? "Start climbing today." : `${streak === 1 ? "day" : "days"} of climbing`}
                    </Text>
                    {next && <Text style={s.next}>{left} {left === 1 ? "day" : "days"} to camp {next}</Text>}
                </View>
            </View>

            <InfoRow label="Last 30 days" value={`${habit.completion_percentage}%`} />
            <InfoRow label="All check-offs" value={withComma(habit.total)} />
            <InfoRow label="Reminder" value={habit.reminder_time || "Off"} />
        </ScrollPage>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    mountain: {
        position: "absolute",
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

    names: {
        position: "absolute",
        left: 20,
        right: 20,
    },

    plan: {
        color: colors.soft,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 21,
        marginTop: 2,
    },

    name: {
        color: colors.text,
        fontFamily: fonts.heavy,
        letterSpacing: -0.8,
    },

    bigName: {
        fontSize: 32,
        lineHeight: 38,
    },

    mediumName: {
        fontSize: 24,
        lineHeight: 29,
    },

    smallName: {
        fontSize: 20,
        lineHeight: 25,
    },

    streak: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 14,
        marginTop: 22,
        marginBottom: 26,
    },

    // iOS cuts letters when lineHeight is smaller than the font, so the margins make it tight
    number: {
        color: colors.accent,
        fontFamily: fonts.heavy,
        fontSize: 104,
        lineHeight: 114,
        letterSpacing: -6,
        marginVertical: -15,
        paddingRight: 6,
        marginRight: -6,
    },

    zero: {
        color: colors.noStreak,
    },

    // leaves space for "20 days to camp 120"
    longNumber: {
        fontSize: 84,
        lineHeight: 92,
        letterSpacing: -5,
        marginVertical: -12,
    },

    info: {
        flex: 1,
    },

    climbing: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 18,
        lineHeight: 23,
    },

    next: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 23,
    },

    infoRow: {
        height: 49,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: colors.line,
    },

    infoLabel: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 17,
    },

    infoValue: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 17,
    },
}));
