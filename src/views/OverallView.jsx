import {
    View,
    Text,
    ScrollView,
    StyleSheet,
} from "react-native";

import { colors } from "../theme";
import { useHabits } from "../context/HabitContext";

export default function OverallView() {

    const { habits } = useHabits();


    const totalHabits =
        habits.length;


    const totalCompletions =
        habits.reduce(
            (sum, habit) =>
                sum + (habit.total || 0),
            0
        );


    const bestStreak =
        Math.max(
            0,
            ...habits.map(
                h => h.streak || 0
            )
        );


    const possible =
        habits.length * 30;


    const consistency =
        possible === 0
            ? 0
            : Math.min(
                100,
                Math.round(
                    (totalCompletions / possible) * 100
                )
            );


    return (

        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.container}
        >


            <View style={s.hero}>


                <Text style={s.icon}>
                    🏆
                </Text>


                <Text style={s.title}>
                    Your Journey
                </Text>


                <Text style={s.subtitle}>
                    Building better habits every day
                </Text>


                <Text style={s.percent}>
                    {consistency}%
                </Text>


                <Text style={s.small}>
                    Overall consistency
                </Text>


                <View style={s.barBg}>

                    <View
                        style={[
                            s.bar,
                            {
                                width:
                                    `${consistency}%`
                            }
                        ]}
                    />

                </View>


            </View>



            <Text style={s.section}>
                Your Progress
            </Text>



            <View style={s.grid}>


                <Stat
                    value={totalHabits}
                    label="Habits"
                />


                <Stat
                    value={totalCompletions}
                    label="Completed"
                />


                <Stat
                    value={`${bestStreak}🔥`}
                    label="Best streak"
                />


            </View>



            <Text style={s.section}>
                Motivation
            </Text>



            <View style={s.card}>


                <Text style={s.quote}>
                    "Small actions create massive changes."
                </Text>


                <Text style={s.muted}>
                    Stay consistent and keep improving.
                </Text>


            </View>



        </ScrollView>

    );

}



function Stat({
    value,
    label
}) {

    return (

        <View style={s.stat}>


            <Text style={s.statNumber}>
                {value}
            </Text>


            <Text style={s.statLabel}>
                {label}
            </Text>


        </View>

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
        borderRadius: 30,
        padding: 30,
        alignItems: "center",
    },


    icon: {
        fontSize: 42,
    },


    title: {
        color: colors.text,
        fontSize: 32,
        fontWeight: "900",
        marginTop: 10,
    },


    subtitle: {
        color: colors.muted,
        marginTop: 5,
        textAlign: "center",
    },


    percent: {
        color: colors.accent,
        fontSize: 55,
        fontWeight: "900",
        marginTop: 20,
    },


    small: {
        color: colors.muted,
    },


    barBg: {
        width: "100%",
        height: 12,
        backgroundColor: "#222",
        borderRadius: 20,
        marginTop: 20,
        overflow: "hidden",
    },


    bar: {
        height: "100%",
        backgroundColor: colors.accent,
    },


    section: {
        color: colors.text,
        fontSize: 22,
        fontWeight: "900",
        marginTop: 25,
        marginBottom: 15,
    },


    grid: {
        flexDirection: "row",
        gap: 12,
    },


    stat: {
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 18,
    },


    statNumber: {
        color: colors.text,
        fontSize: 25,
        fontWeight: "900",
    },


    statLabel: {
        color: colors.muted,
        marginTop: 5,
        fontSize: 12,
    },


    card: {
        backgroundColor: colors.card,
        padding: 22,
        borderRadius: 25,
    },


    quote: {
        color: colors.text,
        fontSize: 18,
        fontWeight: "800",
    },


    muted: {
        color: colors.muted,
        marginTop: 10,
    },

});