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


    const totalCompletions =
        habits.reduce(
            (sum, habit) =>
                sum + (habit.total || 0),
            0
        );


    const totalHabits =
        habits.length;


    const bestStreak =
        Math.max(
            0,
            ...habits.map(
                h => h.streak || 0
            )
        );



    // XP SYSTEM

    const xp =
        totalCompletions * 10;


    const level =
        Math.floor(
            xp / 100
        ) + 1;


    const currentXP =
        xp % 100;



    const achievements = [

        {
            icon: "🌱",
            title: "First Step",
            text: "Create your first habit",
            unlocked:
                totalHabits >= 1,
        },


        {
            icon: "🔥",
            title: "7 Day Warrior",
            text: "Reach a 7 day streak",
            unlocked:
                bestStreak >= 7,
        },


        {
            icon: "🏆",
            title: "Century Club",
            text: "Complete 100 habits",
            unlocked:
                totalCompletions >= 100,
        },


        {
            icon: "👑",
            title: "Habit Master",
            text: "Reach 500 completions",
            unlocked:
                totalCompletions >= 500,
        },

    ];



    return (

        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.container}
        >


            {/* PROFILE */}

            <View style={s.profile}>


                <View style={s.avatar}>

                    <Text style={s.avatarText}>
                        ⭐
                    </Text>

                </View>



                <Text style={s.level}>
                    Level {level}
                </Text>


                <Text style={s.rank}>
                    Habit Builder
                </Text>



                <View style={s.progressBg}>

                    <View
                        style={[
                            s.progress,
                            {
                                width:
                                    `${currentXP}%`
                            }
                        ]}
                    />

                </View>


                <Text style={s.xp}>
                    {currentXP}/100 XP
                </Text>


            </View>





            {/* STATS */}


            <Text style={s.title}>
                Your journey
            </Text>



            <View style={s.stats}>


                <Stat
                    number={totalCompletions}
                    label="Completions"
                />


                <Stat
                    number={totalHabits}
                    label="Habits"
                />


                <Stat
                    number={`${bestStreak}🔥`}
                    label="Best streak"
                />


            </View>





            {/* ACHIEVEMENTS */}


            <Text style={s.title}>
                Achievements
            </Text>



            {
                achievements.map(
                    (item, index) => (

                        <View
                            key={index}
                            style={[
                                s.achievement,
                                !item.unlocked &&
                                s.locked
                            ]}
                        >


                            <Text style={s.icon}>
                                {
                                    item.unlocked
                                        ? item.icon
                                        : "🔒"
                                }
                            </Text>



                            <View>

                                <Text style={s.aTitle}>
                                    {item.title}
                                </Text>


                                <Text style={s.aText}>
                                    {item.text}
                                </Text>

                            </View>



                        </View>

                    ))
            }





            {/* LIFETIME MESSAGE */}


            <View style={s.quote}>

                <Text style={s.quoteText}>
                    "Small actions become extraordinary
                    results."
                </Text>


            </View>


        </ScrollView>

    );

}




function Stat({
    number,
    label
}) {

    return (

        <View style={s.stat}>


            <Text style={s.number}>
                {number}
            </Text>


            <Text style={s.label}>
                {label}
            </Text>


        </View>

    );

}





const s = StyleSheet.create({


    container: {
        padding: 20,
        paddingBottom: 120,
    },



    profile: {
        backgroundColor: colors.card,
        borderRadius: 30,
        padding: 25,
        alignItems: "center",
    },



    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.card2,
        justifyContent: "center",
        alignItems: "center",
    },


    avatarText: {
        fontSize: 38,
    },



    level: {
        color: colors.text,
        fontSize: 30,
        fontWeight: "900",
        marginTop: 15,
    },



    rank: {
        color: colors.muted,
        marginTop: 5,
    },



    progressBg: {
        height: 12,
        width: "100%",
        backgroundColor: "#222",
        borderRadius: 10,
        marginTop: 20,
        overflow: "hidden",
    },


    progress: {
        height: "100%",
        backgroundColor: colors.accent,
    },


    xp: {
        color: colors.muted,
        marginTop: 8,
    },





    title: {
        color: colors.text,
        fontSize: 22,
        fontWeight: "900",
        marginTop: 25,
        marginBottom: 12,
    },



    stats: {
        flexDirection: "row",
        gap: 10,
    },



    stat: {
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 18,
    },


    number: {
        color: colors.accent,
        fontSize: 28,
        fontWeight: "900",
    },


    label: {
        color: colors.muted,
        marginTop: 5,
        fontSize: 12,
    },





    achievement: {
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 18,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },


    locked: {
        opacity: .45,
    },



    icon: {
        fontSize: 35,
        marginRight: 15,
    },


    aTitle: {
        color: colors.text,
        fontWeight: "800",
        fontSize: 16,
    },


    aText: {
        color: colors.muted,
        marginTop: 4,
    },




    quote: {
        marginTop: 20,
        backgroundColor: colors.card2,
        padding: 20,
        borderRadius: 25,
    },


    quoteText: {
        color: colors.text,
        fontStyle: "italic",
        textAlign: "center",
    },



});