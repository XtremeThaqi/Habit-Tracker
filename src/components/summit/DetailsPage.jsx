import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Mountain, { MOUNTAIN_HEIGHT } from "./Mountain";
import ScrollPage from "./ScrollPage";
import BottomButton from "../BottomButton";
import Bump from "../Bump";
import RoundButton from "../RoundButton";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { milestones } from "../../utils/dates";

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

export default function DetailsPage({ habit, done, onBack, onEdit, onToggle }) {
    const s = useStyles();
    const { top } = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const { streak } = habit;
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
                        <RoundButton icon="pencil-outline" label="Edit habit" onPress={onEdit} />
                    </View>
                    <Text style={[s.name, s[getNameSize(habit.name)], { top: top + 65 }]} numberOfLines={2}>
                        {habit.name}
                    </Text>
                </>
            }
            footer={
                <BottomButton
                    title={done ? "Done today" : "Mark today as done"}
                    icon={done ? "check" : null}
                    outline={!done}
                    onPress={onToggle}
                />
            }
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
            <InfoRow label="All check-offs" value={habit.total} />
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
        justifyContent: "space-between",
    },

    name: {
        position: "absolute",
        left: 20,
        right: 20,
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
