import {
    View,
    Text,
    ScrollView,
    StyleSheet,
} from "react-native";

import { colors } from "../theme";
import { useHabits } from "../context/HabitContext";

import ProgressRing from "../components/ProgressRing";
import StatCard from "../components/StatCard";

import {
    calculateWeeklyScore,
    calculateBestStreak,
    calculateTotalCompletions,
} from "../utils/calculations";

import {
    getLast7Days,
    getCompletedDays,
} from "../utils/dates";


export default function WeeklyView() {
    const { habits } = useHabits();

    const percentage =
        calculateWeeklyScore(habits);


    const streak =
        calculateBestStreak(habits);


    const dates =
        getLast7Days();


    const activity =
        getCompletedDays(
            habits,
            dates.map(
                d => d.date
            )
        );



    const sortedHabits =
        [...habits]
            .sort(
                (a, b) =>
                    (b.streak || 0) -
                    (a.streak || 0)
            );



    return (

        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.container}
        >


            <View style={s.hero}>

                <Text style={s.kicker}>
                    THIS WEEK
                </Text>


                <ProgressRing
                    progress={percentage}
                    size={160}
                />


                <Text style={s.subtitle}>
                    Weekly consistency
                </Text>

            </View>

            <View style={s.stats}>

                <StatCard
                    icon="🔥"
                    value={`${streak}`}
                    label="Best streak"
                />
            </View>

            <Text style={s.section}>
                Activity
            </Text>

            <View style={s.days}>

                {
                    activity.map(
                        (day, index) => (

                            <View
                                key={index}
                                style={[
                                    s.day,
                                    day.completed &&
                                    s.activeDay
                                ]}
                            >

                                <Text style={s.dayText}>
                                    {
                                        dates[index]
                                            ?.label
                                    }
                                </Text>

                            </View>
                        ))
                }
            </View>

            <Text style={s.section}>
                Habit performance
            </Text>

            {
                sortedHabits.map(
                    habit => (

                        <View
                            key={habit.id}
                            style={s.card}
                        >

                            <Text style={s.emoji}>
                                {habit.emoji}
                            </Text>

                            <View style={s.info}>
                                <Text style={s.name}>
                                    {habit.name}
                                </Text>

                                <Text style={s.small}>
                                    🔥 {habit.streak || 0} day streak
                                </Text>
                            </View>

                            <Text style={s.number}>
                                {habit.total || 0}
                            </Text>
                        </View>
                    ))
            }
        </ScrollView>
    );
}

const s = StyleSheet.create({

    container: {
        padding: 20,
        paddingBottom: 120,
        paddingTop: 10
    },


    hero: {
        backgroundColor: colors.card,
        borderRadius: 28,
        padding: 25,
        alignItems: "center",
    },


    kicker: {
        color: colors.accent,
        fontSize: 12,
        fontWeight: "900",
        marginBottom: 15,
    },


    subtitle: {
        color: colors.muted,
        marginTop: 10,
    },

    stats: {
        flexDirection: "row",
        gap: 12,
        marginTop: 15,
    },

    section: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "900",
        marginTop: 25,
        marginBottom: 12,
    },


    days: {
        flexDirection: "row",
        justifyContent: "space-between",
    },


    day: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.card,
        alignItems: "center",
        justifyContent: "center",
    },


    activeDay: {
        backgroundColor: colors.accent,
    },


    dayText: {
        color: colors.text,
        fontWeight: "800",
    },


    card: {
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 22,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },


    emoji: {
        fontSize: 30,
        marginRight: 14,
    },


    info: {
        flex: 1,
    },


    name: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "800",
    },


    small: {
        color: colors.muted,
        marginTop: 4,
    },


    number: {
        color: colors.accent,
        fontSize: 24,
        fontWeight: "900",
    },

});