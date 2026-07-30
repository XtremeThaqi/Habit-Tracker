import { useRef } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useHabits } from "../context/HabitContext";
import { getLast7Days, formatDate } from "../utils/dates";
import { today } from "../utils/date";
import { colors } from "../theme";

export default function HabitCard({ habit, onDelete }) {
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
        event.stopPropagation?.();
        animateScale(0.92);
        try {
            await Haptics.selectionAsync();
        } catch {}
        completeHabit(habit.id);
        animateScale(1);
    };

    return (
        <Pressable style={s.card} onPress={() => router.push(`/habits/${habit.id}`)}>
            <View style={s.rowTop}>
                <Text style={s.emoji}>{habit.emoji || "⭐"}</Text>
                <Text style={s.name}>{habit.name}</Text>

                {onDelete ? (
                    <Pressable
                        onPress={(e) => { e.stopPropagation?.(); onDelete(); }}
                        style={s.deleteTouch}
                    >
                        <Ionicons name="trash" size={18} color={colors.danger} />
                    </Pressable>
                ) : null}

                <Pressable
                    onPress={handleComplete}
                    onPressIn={() => animateScale(0.92)}
                    onPressOut={() => animateScale(1)}
                    style={s.checkTouch}
                >
                    <Animated.View style={[s.check, completedToday && s.checked, { transform: [{ scale: scaleAnim }] }]} />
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
        marginVertical: 10,
    },
    rowTop: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    emoji: {
        fontSize: 28,
        marginRight: 12,
    },
    name: {
        color: colors.text,
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
    },
    check: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: colors.borderSoft,
        backgroundColor: colors.card,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checked: {
        backgroundColor: colors.green,
        borderColor: colors.greenGlow,
        shadowColor: colors.green,
        shadowOpacity: 0.9,
        shadowRadius: 10,
        elevation: 8,
    },
    weekRow: {
        marginTop: 14,
    },
    labels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
    },
    dayLabel: {
        color: colors.muted,
        fontSize: 12,
        width: 28,
        textAlign: 'center',
        fontWeight: '800',
    },
    dots: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 6,
        marginTop: 6,
    },
    checkTouch: {
        borderRadius: 22,
        overflow: 'hidden',
    },
    deleteTouch: {
        marginRight: 8,
        padding: 6,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dotWrapper: {
        width: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    todayDotWrapper: {
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.accent,
        paddingVertical: 2,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 6,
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