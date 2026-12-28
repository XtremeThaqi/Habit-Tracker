import { View } from "react-native";
import Animated, { Easing, useAnimatedStyle } from "react-native-reanimated";
import Text from "../Text";
import WeekHeader from "../WeekHeader";
import { createStyles } from "../../utils/createStyles";
import { getCurrentWeek, today } from "../../utils/dates";
import { getPart } from "../../utils/motion";

const BAR_HEIGHT = 70;

const easeOut = Easing.out(Easing.cubic);

// the bars start one after another
function Bar({ day, index, grow }) {
    const s = useStyles();
    const growStyle = useAnimatedStyle(() => ({
        transform: [{ scaleY: getPart(grow.value, index * 0.05, 0.7, easeOut) }],
    }));

    return (
        <Animated.View
            style={[s.bar, day.date === today() && s.todayBar, { height: (day.done / day.total) * BAR_HEIGHT }, growStyle]}
        />
    );
}

export default function WeekChart({ habits, grow }) {
    const s = useStyles();
    const week = getCurrentWeek(habits);

    return (
        <>
            <WeekHeader week={week} habits={habits} />

            <View style={s.week}>
                {week.map((day, i) => {
                    const isToday = day.date === today();
                    const isEmpty = day.date > today() || day.total === 0;
                    return (
                        <View key={day.date} style={s.day}>
                            <Text style={[s.count, isToday && s.todayCount]}>{isEmpty ? "" : day.done}</Text>
                            {day.done > 0 ? (
                                <Bar day={day} index={i} grow={grow} />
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
        transformOrigin: "bottom",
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
