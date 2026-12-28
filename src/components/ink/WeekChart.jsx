import { View } from "react-native";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { getCurrentWeek, today } from "../../utils/dates";

const BAR_HEIGHT = 70;

export default function WeekChart({ habits }) {
    const s = useStyles();
    const week = getCurrentWeek(habits);
    const done = week.reduce((sum, day) => sum + day.done, 0);
    const total = week.reduce((sum, day) => sum + day.total, 0);

    return (
        <>
            <View style={s.header}>
                <Text style={s.title}>This week</Text>
                <Text style={s.sum}>{done} of {total} done</Text>
            </View>

            <View style={s.week}>
                {week.map((day) => {
                    const isToday = day.date === today();
                    const isFuture = day.date > today();
                    return (
                        <View key={day.date} style={s.day}>
                            <Text style={[s.count, isToday && s.todayCount]}>{isFuture ? "" : day.done}</Text>
                            {day.done > 0 ? (
                                <View style={[s.bar, isToday && s.todayBar, { height: (day.done / day.total) * BAR_HEIGHT }]} />
                            ) : (
                                <View style={s.emptyBar} />
                            )}
                            <Text style={s.letter}>{day.label}</Text>
                        </View>
                    );
                })}
            </View>
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    header: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        marginBottom: 14,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 17,
    },

    sum: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
    },

    week: {
        height: 128,
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
    },

    day: {
        width: 42,
        alignItems: "center",
        gap: 6,
    },

    count: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 20,
    },

    todayCount: {
        color: colors.accent,
    },

    bar: {
        width: "100%",
        borderRadius: 6,
        backgroundColor: colors.done,
    },

    todayBar: {
        backgroundColor: colors.accent,
    },

    emptyBar: {
        width: "100%",
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.faint,
    },

    letter: {
        color: colors.muted,
        fontFamily: fonts.semibold,
        fontSize: 14,
    },
}));
