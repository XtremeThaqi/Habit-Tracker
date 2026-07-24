import {
    View,
    Text,
    ScrollView,
    StyleSheet,
} from "react-native";

import { colors } from "../theme";
import { useHabits } from "../context/HabitContext";


export default function WeeklyView() {

    const { habits } = useHabits();


    const totalPossible =
        habits.length * 7;


    const completed =
        habits.reduce(
            (sum, habit) =>
                sum +
                (habit.completions?.filter(
                    c => c.completed
                ).length || 0),
            0
        );


    const percentage =
        totalPossible
            ? Math.min(
                100,
                Math.round(
                    (completed / totalPossible) * 100
                )
            )
            : 0;



    const days = [
        "M",
        "T",
        "W",
        "T",
        "F",
        "S",
        "S",
    ];



    const sortedHabits = [...habits]
        .sort(
            (a, b) =>
                (b.streak || 0)
                -
                (a.streak || 0)
        );



    return (

        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.container}
        >


            {/* HERO */}

            <View style={s.hero}>


                <Text style={s.kicker}>
                    THIS WEEK
                </Text>


                <View style={s.circle}>

                    <Text style={s.percent}>
                        {percentage}%
                    </Text>

                </View>


                <Text style={s.subtitle}>
                    Weekly consistency
                </Text>


            </View>



            {/* STREAK */}


            <View style={s.streak}>

                <Text style={s.fire}>
                    🔥
                </Text>


                <View>

                    <Text style={s.streakTitle}>
                        Current streak
                    </Text>


                    <Text style={s.streakValue}>
                        {
                            Math.max(
                                0,
                                ...habits.map(
                                    h => h.streak || 0
                                )
                            )
                        } days
                    </Text>

                </View>

            </View>




            {/* DAYS */}


            <Text style={s.section}>
                Activity
            </Text>


            <View style={s.days}>

                {
                    days.map((day, index) => (

                        <View
                            key={index}
                            style={[
                                s.day,
                                index < percentage / 15 &&
                                s.activeDay
                            ]}
                        >

                            <Text style={s.dayText}>
                                {day}
                            </Text>


                        </View>

                    ))
                }

            </View>





            {/* HABITS */}


            <Text style={s.section}>
                Habit performance
            </Text>



            {
                sortedHabits.map(h => (


                    <View
                        key={h.id}
                        style={s.card}
                    >

                        <Text style={s.emoji}>
                            {h.emoji}
                        </Text>


                        <View style={{ flex: 1 }}>

                            <Text style={s.name}>
                                {h.name}
                            </Text>


                            <Text style={s.small}>
                                🔥 {h.streak || 0} day streak
                            </Text>


                        </View>


                        <Text style={s.number}>
                            {h.total || 0}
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
    },


    circle: {
        width: 150,
        height: 150,
        borderRadius: 75,
        borderWidth: 12,
        borderColor: colors.accent,
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 20,
    },


    percent: {
        color: colors.text,
        fontSize: 42,
        fontWeight: "900",
    },


    subtitle: {
        color: colors.muted,
    },



    streak: {
        backgroundColor: colors.card,
        marginTop: 15,
        padding: 18,
        borderRadius: 22,
        flexDirection: "row",
        alignItems: "center",
    },


    fire: {
        fontSize: 35,
        marginRight: 15,
    },


    streakTitle: {
        color: colors.muted,
    },


    streakValue: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "900",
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
        width: 38,
        height: 38,
        borderRadius: 19,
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


    name: {
        color: colors.text,
        fontWeight: "800",
        fontSize: 16,
    },


    small: {
        color: colors.muted,
        marginTop: 4,
    },


    number: {
        color: colors.accent,
        fontWeight: "900",
        fontSize: 24,
    },
});