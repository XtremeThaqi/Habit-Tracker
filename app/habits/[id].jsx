import { useEffect, useMemo, useState } from "react";
import {
    View,
    Text,
    Pressable,
    ScrollView,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { useHabits } from "../../src/context/HabitContext";
import { colors } from "../../src/theme";
import Screen from "../../src/components/Screen";

import {
    formatDate,
    today,
} from "../../src/utils/dates";


const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const weekdays = [
    "MON",
    "TUE",
    "WED",
    "THU",
    "FRI",
    "SAT",
    "SUN",
];


export default function HabitDetails() {
    const { id } = useLocalSearchParams();

    const {
        habits,
        resetHabit,
        setAchievementPopup,
    } = useHabits();


    const [calendarDate, setCalendarDate] = useState(new Date());


    const habit = habits.find(
        (h) => h.id.toString() === id
    );

    const completedDays = useMemo(() => {
        return new Set(
            (habit?.completions || [])
                .filter((item) => item.completed !== false)
                .map((item) =>
                    formatDate(item.date)
                )
        );
    }, [habit]);

    const completedCount = completedDays.size;

    const accuracy = useMemo(() => {
        if (!completedDays.size) {
            return 0;
        }


        const dates = Array.from(
            completedDays
        ).sort();


        const start = new Date(
            dates[0]
        );

        const end = new Date(
            dates[dates.length - 1]
        );


        let totalDays = 0;


        while (start <= end) {

            totalDays++;

            start.setDate(
                start.getDate() + 1
            );
        }


        return Math.round(
            (completedDays.size / totalDays) * 100
        );

    }, [completedDays]);

    const milestones = useMemo(() => {

        const count =
            Math.max(
                completedCount,
                1
            );


        const block =
            Math.floor(
                (count - 1) / 45
            );


        const base =
            block * 45;


        return [
            base + 1,
            base + 10,
            base + 20,
            base + 30,
            base + 45,
        ];

    }, [completedCount]);

    useEffect(() => {

        if (
            completedCount > 0 &&
            completedCount % 45 === 0
        ) {

            setAchievementPopup([
                "🏅",
                `${completedCount}-Day Streak!`,
                `You've reached ${completedCount} completed days!`,
                completedCount,
            ]);

        }

    }, [completedCount]);

    const calendar = useMemo(() => {

        const year =
            calendarDate.getFullYear();

        const month =
            calendarDate.getMonth();


        const first =
            new Date(
                year,
                month,
                1
            );


        const last =
            new Date(
                year,
                month + 1,
                0
            );


        let offset =
            first.getDay();


        if (offset === 0) {
            offset = 6;
        } else {
            offset--;
        }


        const days = [];


        for (
            let i = 0;
            i < offset;
            i++
        ) {
            days.push(null);
        }


        for (
            let i = 1;
            i <= last.getDate();
            i++
        ) {
            days.push(i);
        }


        return {
            year,
            month,
            days,
        };


    }, [calendarDate]);



    const currentMonthStart =
        new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            1
        );


    const canGoNext =
        calendarDate < currentMonthStart;



    const changeMonth = (amount) => {

        const next =
            new Date(
                calendarDate.getFullYear(),
                calendarDate.getMonth() + amount,
                1
            );


        if (
            next > currentMonthStart
        ) {
            return;
        }


        setCalendarDate(next);
    };



    const reset = () => {

        Alert.alert(
            "Reset Habit",
            "This action cannot be undone. All completed days and progress will be removed.",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Reset",
                    style: "destructive",
                    onPress: () =>
                        resetHabit(habit.id),
                },
            ]
        );

    };



    const accuracyColor =
        accuracy >= 90
            ? colors.green
            : accuracy >= 50
                ? colors.orange
                : colors.danger;



    if (!habit) {

        return (
            <Screen>
                <View
                    style={{
                        flex: 1,
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <ActivityIndicator />
                </View>
            </Screen>
        );

    }



    return (
        <Screen>

            <View style={s.header}>

                <Pressable
                    onPress={() => router.back()}
                    style={s.backButton}
                >
                    <Ionicons
                        name="chevron-back"
                        size={28}
                        color={colors.text}
                    />
                </Pressable>


                <Pressable
                    style={s.editButton}
                    onPress={() =>
                        router.push(
                            `/edit/${habit.id}`
                        )
                    }
                >
                    <Text style={s.editText}>
                        Edit
                    </Text>
                </Pressable>

            </View>


            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.content}
            >


                <View style={s.hero}>

                    <Text style={s.emoji}>
                        {habit.emoji || "⭐"}
                    </Text>


                    <Text style={s.name}>
                        {habit.name}
                    </Text>


                    <LinearGradient
                        colors={[
                            "#140C08",
                            "#3A2418",
                            "#2A1D14",
                            "#140C08",
                        ]}
                        style={s.streakBox}
                    >

                        <Ionicons
                            name="flame"
                            size={18}
                            color={colors.orange}
                        />

                        <Text style={s.streakText}>
                            {" "}
                            {completedCount} days
                        </Text>

                    </LinearGradient>

                </View>
                <View style={s.timelineRow}>

                    {milestones.map((day, index) => {

                        const previous =
                            index === 0
                                ? 0
                                : milestones[index - 1];


                        const progress =
                            Math.max(
                                0,
                                Math.min(
                                    1,
                                    (completedCount - previous) /
                                    (day - previous)
                                )
                            );


                        const reached =
                            completedCount >= day;


                        return (

                            <View
                                key={day}
                                style={s.stepContainer}
                            >

                                {index > 0 && (

                                    <View style={s.lineSegment}>

                                        <View
                                            style={[
                                                s.lineSegmentFill,
                                                {
                                                    width:
                                                        `${progress * 100}%`,
                                                },
                                            ]}
                                        />

                                    </View>

                                )}


                                <View style={s.dotWrapper}>

                                    <View
                                        style={[
                                            s.circle,
                                            reached &&
                                            s.circleDone,
                                        ]}
                                    />

                                </View>


                                <Text style={s.dayLabel}>
                                    Day {day}
                                </Text>


                            </View>

                        );

                    })}

                </View>



                <View style={s.accuracy}>

                    <View style={s.accuracyLeft}>

                        <View style={s.iconContainer}>

                            <Ionicons
                                name="stats-chart"
                                size={24}
                                color={colors.text}
                            />

                        </View>


                        <Text style={s.accuracyTitle}>
                            Accuracy
                        </Text>

                    </View>



                    {accuracy === 100 ? (

                        <LinearGradient
                            colors={[
                                "#0E2E1A",
                                "#1F5A33",
                                "#16512A",
                                "#0B2A15",
                            ]}
                            style={s.accuracyValue}
                        >

                            <Text style={s.accuracyText}>
                                {accuracy}%
                            </Text>

                        </LinearGradient>

                    ) : (

                        <View
                            style={[
                                s.accuracyValue,
                                {
                                    backgroundColor:
                                        accuracyColor,
                                },
                            ]}
                        >

                            <Text style={s.accuracyText}>
                                {accuracy}%
                            </Text>

                        </View>

                    )}

                </View>




                <View style={s.calendar}>


                    <View style={s.monthHeader}>


                        <Text style={s.month}>
                            {months[calendar.month]} {calendar.year}
                        </Text>



                        <View style={s.arrows}>


                            <Pressable
                                onPress={() =>
                                    changeMonth(-1)
                                }
                            >

                                <Text style={s.arrow}>
                                    ‹
                                </Text>

                            </Pressable>



                            <Pressable
                                disabled={!canGoNext}
                                onPress={() =>
                                    changeMonth(1)
                                }
                            >

                                <Text
                                    style={[
                                        s.arrow,
                                        !canGoNext &&
                                        s.disabledArrow,
                                    ]}
                                >
                                    ›
                                </Text>

                            </Pressable>


                        </View>


                    </View>




                    <View style={s.week}>

                        {weekdays.map((day) => (

                            <Text
                                key={day}
                                style={s.weekDay}
                            >
                                {day}
                            </Text>

                        ))}

                    </View>




                    <View style={s.grid}>

                        {calendar.days.map(
                            (day, index) => {


                                if (!day) {

                                    return (
                                        <View
                                            key={index}
                                            style={s.cell}
                                        />
                                    );

                                }



                                const date =
                                    `${calendar.year}-${String(
                                        calendar.month + 1
                                    ).padStart(2, "0")}-${String(
                                        day
                                    ).padStart(2, "0")}`;



                                const completed =
                                    completedDays.has(date);



                                const isCurrent =
                                    date === today();



                                return (

                                    <View
                                        key={index}
                                        style={s.cell}
                                    >

                                        <View
                                            style={[
                                                s.date,
                                                completed &&
                                                s.completedDate,
                                                isCurrent &&
                                                !completed &&
                                                s.currentDate,
                                            ]}
                                        >

                                            <Text
                                                style={[
                                                    s.dateText,
                                                    completed &&
                                                    s.completedText,
                                                    isCurrent &&
                                                    !completed &&
                                                    s.currentText,
                                                ]}
                                            >
                                                {day}
                                            </Text>

                                        </View>

                                    </View>

                                );

                            }
                        )}

                    </View>


                </View>




                <View style={s.resetWrapper}>

                    <Pressable
                        style={s.resetButton}
                        onPress={reset}
                    >

                        <Ionicons
                            name="refresh-outline"
                            size={20}
                            color={colors.text}
                        />

                        <Text style={s.resetText}>
                            Reset Habit
                        </Text>

                    </Pressable>

                </View>



            </ScrollView>


        </Screen>
    );
}

const s = StyleSheet.create({
    header: {
        height: 55,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    backButton: {
        width: 46,
        height: 46,
        borderRadius: 100,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    editButton: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 100,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    editText: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "600",
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: 70,
    },

    hero: {
        alignItems: "center",
        marginTop: 30,
    },

    emoji: {
        fontSize: 50,
    },

    name: {
        color: colors.text,
        fontSize: 32,
        fontWeight: "800",
        marginTop: 5,
    },

    streakBox: {
        marginTop: 8,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
    },

    streakText: {
        color: colors.text,
        fontSize: 13,
        fontWeight: "700",
    },

    timelineRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 30,
    },

    stepContainer: {
        flex: 1,
        alignItems: "center",
    },

    lineSegment: {
        position: "absolute",
        top: 8,
        left: "-50%",
        right: "50%",
        height: 2,
        backgroundColor: colors.borderSoft,
    },

    lineSegmentFill: {
        height: "100%",
        backgroundColor: colors.orange,
    },

    dotWrapper: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: colors.card,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 2,
    },

    circle: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: colors.borderSoft,
    },

    circleDone: {
        backgroundColor: colors.orange,
    },

    dayLabel: {
        marginTop: 12,
        color: colors.muted,
        fontSize: 11,
        fontWeight: "700",
    },

    accuracy: {
        marginTop: 25,
        padding: 20,
        borderRadius: 26,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    accuracyLeft: {
        flexDirection: "row",
        alignItems: "center",
    },

    iconContainer: {
        marginRight: 12,
    },

    accuracyTitle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: "700",
    },

    accuracyValue: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 16,
    },

    accuracyText: {
        color: colors.text,
        fontWeight: "800",
    },

    calendar: {
        marginTop: 20,
        padding: 20,
        borderRadius: 26,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    monthHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    month: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "700",
    },

    arrows: {
        flexDirection: "row",
        gap: 20,
    },

    arrow: {
        color: colors.text,
        fontSize: 38,
    },

    disabledArrow: {
        opacity: 0.3,
    },

    week: {
        flexDirection: "row",
        marginTop: 16,
    },

    weekDay: {
        flex: 1,
        textAlign: "center",
        color: colors.muted,
        fontWeight: "800",
        fontSize: 13,
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 10,
    },

    cell: {
        width: "14.28%",
        height: 50,
        justifyContent: "center",
        alignItems: "center",
    },

    date: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: "center",
        alignItems: "center",
    },

    completedDate: {
        backgroundColor: colors.orangeSoft,
    },

    currentDate: {
        borderWidth: 1,
        borderColor: colors.orange,
    },

    dateText: {
        color: colors.text,
        fontSize: 16,
    },

    completedText: {
        color: colors.orange,
        fontWeight: "800",
    },

    currentText: {
        color: colors.orange,
    },

    resetWrapper: {
        marginTop: 20,
        alignItems: "center",
    },

    resetButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 100,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    resetText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
    },
});