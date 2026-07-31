import { useRef } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useHabits } from "../context/HabitContext";
import { getLast7Days, formatDate } from "../utils/dates";
import { today } from "../utils/date";
import { colors } from "../theme";

export default function HabitCard({ habit }) {
    const { completeHabit } = useHabits();
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const last7 = getLast7Days();

    const statuses = last7.map(d => {
        const done = (habit.completions || []).some(c => c.completed && formatDate(c.date) === d.date);
        return { ...d, done };
    });

    const completedToday = statuses.find(s => s.date === today())?.done ?? false;

    const animateScale = (value) => {
        Animated.spring(scaleAnim, {
            toValue: value,
            friction: 8,
            tension: 170,
            useNativeDriver: true,
        }).start();
    };

    const handleComplete = async (event) => {
        event?.stopPropagation?.();
        animateScale(0.92);
        completeHabit(habit.id);
        animateScale(1);
    };

    return (
        <Pressable
            style={s.card}
            onPress={() => router.push(`/details/${habit.id}`)}
        >
            <View style={s.rowTop}>
                {/* VECTOR ICON INSTEAD OF EMOJI */}
                <MaterialCommunityIcons
                    name={habit.emoji || "star-outline"}
                    size={30}
                    color="#FFFFFF"
                    style={s.icon}
                />
                <Text style={s.name}>{habit.name}</Text>

                <Pressable
                    onPress={handleComplete}
                    onPressIn={() => animateScale(0.92)}
                    onPressOut={() => animateScale(1)}
                    style={s.circleTouch}
                >
                    <Animated.View style={[s.circleWrapper, completedToday && s.circleWrapperActive]}>
                        {completedToday && (
                            <View style={[s.circleGlow, { opacity: 1 }]} />
                        )}
                    </Animated.View>
                </Pressable>
            </View>

            <View style={s.weekRow}>
                <View style={s.labels}>
                    {statuses.map(d => (
                        <Text key={d.date} style={s.dayLabel}>{d.label}</Text>
                    ))}
                </View>

                <View style={s.dots}>
                    {statuses.map(d => (
                        <View key={d.date} style={[s.dotWrapper, d.date === today() && s.todayDotWrapper]}>
                            <View style={[s.dot, d.done ? s.dotDone : s.dotEmpty]} />
                        </View>
                    ))}
                </View>
            </View>
        </Pressable>
    );
}

const s = StyleSheet.create({
    card: {
        backgroundColor: colors.card,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        marginVertical: 8,
    },

    rowTop: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    icon: {
        marginRight: 12,
        opacity: 0.9,
    },

    name: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
    },

    circleWrapper: {
        width: 29,
        height: 29,
        borderRadius: 17,
        borderWidth: 2,
        borderColor: colors.borderSoft,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
        position: "relative",
    },

    circleWrapperActive: {
        borderColor: colors.borderSoft,
        backgroundColor: "transparent",
    },

    circleGlow: {
        backgroundColor: colors.green,
        height: "100%",
        width: "100%",
        borderRadius: 100,
        shadowColor: colors.greenGlow,
        shadowOffset: { width: 0, height: 0 },
        shadowRadius: 10,
        shadowOpacity: 1,
        opacity: 0,
    },

    weekRow: {
        marginTop: 10,
    },

    labels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
    },

    dayLabel: {
        color: colors.muted,
        fontSize: 12,
        width: 16,
        textAlign: 'center',
        fontWeight: '800',
    },

    dots: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 6,
        marginTop: 5,
    },

    dotWrapper: {
        width: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },

    todayDotWrapper: {
        borderRadius: 100,
        borderWidth: 1,
        borderColor: colors.orange,
        paddingVertical: 2,
    },

    dot: {
        width: 14,
        height: 14,
        borderRadius: 100,
    },

    dotDone: {
        backgroundColor: colors.orange,
    },

    dotEmpty: {
        borderWidth: 1,
        borderColor: colors.borderSoft,
        backgroundColor: 'transparent',
    },
});