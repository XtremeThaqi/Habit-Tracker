import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { formatDate, getCurrentWeek, isCompletedOnDate, today } from "../utils/dates";
import { colors } from "../theme";

const SIZE = 40;
const LINE = 3;
const RADIUS = (SIZE - LINE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

function Ring({ progress }) {
    return (
        <Svg width={SIZE} height={SIZE} style={s.ring}>
            <Circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={colors.track}
                strokeWidth={LINE}
                fill="none"
            />
            {progress > 0 && (
                <Circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    stroke={colors.orange}
                    strokeWidth={LINE}
                    strokeLinecap="round"
                    strokeDasharray={LENGTH}
                    strokeDashoffset={LENGTH * (1 - progress)}
                    fill="none"
                />
            )}
        </Svg>
    );
}

export default function WeekRow({ habits }) {
    const getProgress = (date) => {
        if (date > today()) return 0;
        const existing = habits.filter((habit) => formatDate(habit.created_at) <= date);
        if (!existing.length) return 0;
        return existing.filter((habit) => isCompletedOnDate(habit, date)).length / existing.length;
    };

    return (
        <View style={s.row}>
            {getCurrentWeek().map(({ label, day, date }) => {
                const isToday = date === today();
                return (
                    <View key={date} style={s.day}>
                        <Text style={[s.label, isToday && s.today]}>{label}</Text>
                        <View style={s.circle}>
                            <Ring progress={getProgress(date)} />
                            <Text style={[s.number, isToday && s.today]}>{day}</Text>
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

const s = StyleSheet.create({
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    day: {
        alignItems: "center",
    },

    label: {
        color: colors.muted,
        fontSize: 12,
        fontWeight: "600",
        marginBottom: 6,
    },

    circle: {
        width: SIZE,
        height: SIZE,
        alignItems: "center",
        justifyContent: "center",
    },

    // the ring starts at the top
    ring: {
        position: "absolute",
        transform: [{ rotate: "-90deg" }],
    },

    number: {
        color: colors.muted,
        fontSize: 14,
        fontWeight: "600",
    },

    today: {
        color: colors.text,
    },
});
