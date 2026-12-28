import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import PixelNumber from "./PixelNumber";
import Prompt, { toCommand } from "./Prompt";
import TabBar from "./TabBar";
import Weeks from "./Weeks";
import Bump from "../Bump";
import Line from "../Line";
import Screen from "../Screen";
import Text from "../Text";
import TodayButton from "../TodayButton";
import { createStyles } from "../../utils/createStyles";
import { formatDate, getBestStreak, getLastDays, getShortDate, getTime, inDays, isPlanned, today } from "../../utils/dates";
import { getPlanText } from "../../utils/goals";

function Stat({ value, label }) {
    const s = useStyles();

    return (
        <View>
            <Text style={s.value}>{value}</Text>
            <Text style={s.label}>{label}</Text>
        </View>
    );
}

// one day of the log
function LogRow({ habit, date }) {
    const s = useStyles();
    const checkOff = habit.completions?.find((c) => c.completed && c.date.startsWith(date));
    let status = "missed";
    if (checkOff) status = "done";
    else if (!isPlanned(habit, date)) status = "off";
    else if (date === today()) status = "open";

    return (
        <View style={s.logRow}>
            <Text style={[s.log, s.logDate]}>{getShortDate(`${date}T12:00`)}</Text>
            <Text style={[s.log, s.logTime]}>{checkOff?.created_at ? getTime(checkOff.created_at) : "--:--"}</Text>
            <Text style={[s.log, s[status]]}>{status}</Text>
        </View>
    );
}

export default function DetailsPage({ habit, onBack, onEdit }) {
    const s = useStyles();
    const { width } = useWindowDimensions();
    const plan = getPlanText(habit);
    const created = formatDate(habit.created_at);
    const days = getLastDays(5).filter((date) => date >= created).reverse();

    return (
        <Screen>
            <View style={s.header}>
                <Pressable style={[s.link, s.back]} onPress={onBack} accessibilityRole="button" accessibilityLabel="Back">
                    <Text style={s.linkText}>{"< back"}</Text>
                </Pressable>
                <Pressable style={[s.link, s.edit]} onPress={onEdit} accessibilityRole="button" accessibilityLabel="Edit habit">
                    <Text style={s.linkText}>edit</Text>
                </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                <Prompt command={`show ${toCommand(habit.name)}`} />
                {plan && <Text style={s.plan}># {plan}</Text>}

                <View style={s.top}>
                    <Bump habit={habit} size={1.07}>
                        <PixelNumber value={habit.streak} maxWidth={width - 40 - 140} />
                    </Bump>
                    <View style={s.stats}>
                        <Stat value={inDays(habit.streak)} label="Streak" />
                        <Stat value={inDays(getBestStreak(habit))} label="Best" />
                        <Stat value={`${habit.completion_percentage}%`} label="30 days" />
                    </View>
                </View>

                <View style={s.weeks}>
                    <Line />
                    <Weeks habits={[habit]} title="Last 22 weeks" />
                </View>

                <View style={s.days}>
                    <Line />
                    {days.map((date) => <LogRow key={date} habit={habit} date={date} />)}
                </View>
            </ScrollView>

            <TodayButton habit={habit} style={s.button} />
            <TabBar
                active="index"
                onPress={(name) => router.dismissTo(name === "index" ? "/(tabs)" : `/(tabs)/${name}`)}
            />
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 2,
    },

    link: {
        height: 44,
        justifyContent: "center",
    },

    back: {
        paddingRight: 20,
    },

    edit: {
        paddingLeft: 20,
    },

    linkText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: 12,
    },

    plan: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 19,
        marginTop: 6,
    },

    top: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 18,
    },

    stats: {
        height: 171,
        justifyContent: "space-between",
    },

    value: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 26,
        lineHeight: 30,
        textAlign: "right",
    },

    label: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 19,
        textAlign: "right",
    },

    weeks: {
        marginTop: 22,
        paddingTop: 15,
    },

    days: {
        marginTop: 18,
        paddingTop: 13,
    },

    logRow: {
        flexDirection: "row",
    },

    log: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 25,
    },

    logDate: {
        width: 88,
    },

    logTime: {
        width: 66,
    },

    done: {
        color: colors.accent,
    },

    missed: {
        color: colors.danger,
    },

    button: {
        marginHorizontal: 20,
        marginTop: 12,
        marginBottom: 18,
    },
}));
