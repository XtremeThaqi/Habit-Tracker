import {
    View,
    Text,
    ScrollView,
    StyleSheet,
} from "react-native";

import { colors } from "../theme";
import { useHabits } from "../context/HabitContext";


export default function MonthlyView() {

    const { habits } = useHabits();


    const today = new Date();


    const days = Array.from(
        { length: 30 },
        (_, i) => {

            const date = new Date();

            date.setDate(
                today.getDate() - (29 - i)
            );


            return date
                .toISOString()
                .split("T")[0];

        }
    );



    const getCount = (date) => {

        return habits.reduce(
            (total, habit) => {

                const completed =
                    habit.completions?.some(
                        c =>
                            c.date.startsWith(date) &&
                            c.completed
                    );


                return total + (completed ? 1 : 0);

            },
            0
        );

    };



    const monthlyTotal =
        days.reduce(
            (sum, day) =>
                sum + getCount(day),
            0
        );



    const possible =
        days.length * habits.length;


    const percentage =
        possible === 0
            ? 0
            : Math.round(
                (monthlyTotal / possible) * 100
            );



    const bestDay =
        Math.max(
            0,
            ...days.map(
                d => getCount(d)
            )
        );



    return (

        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.container}
        >



            <View style={s.hero}>


                <Text style={s.heroTitle}>
                    Monthly Progress
                </Text>


                <Text style={s.percent}>
                    {percentage}%
                </Text>


                <Text style={s.subtitle}>
                    consistency this month
                </Text>



                <View style={s.barBg}>


                    <View
                        style={[
                            s.bar,
                            {
                                width:
                                    `${percentage}%`
                            }
                        ]}
                    />


                </View>


            </View>





            <Text style={s.title}>
                Last 30 days
            </Text>




            <View style={s.calendar}>


                {
                    days.map(
                        day => {


                            const count =
                                getCount(day);


                            return (

                                <View
                                    key={day}
                                    style={[
                                        s.day,

                                        count === 0 &&
                                        s.empty,

                                        count === 1 &&
                                        s.low,

                                        count >= 2 &&
                                        s.medium,

                                        count >= 4 &&
                                        s.high,
                                    ]}
                                />

                            );


                        }
                    )
                }



            </View>





            <View style={s.stats}>


                <Box
                    number={monthlyTotal}
                    text="Completions"
                />


                <Box
                    number={bestDay}
                    text="Best day"
                />


                <Box
                    number={habits.length}
                    text="Tracked"
                />


            </View>





            <Text style={s.title}>
                Habit breakdown
            </Text>




            {
                habits.map(
                    habit => {


                        const completed =
                            days.filter(
                                d =>
                                    habit.completions?.some(
                                        c =>
                                            c.date.startsWith(d) &&
                                            c.completed
                                    )
                            ).length;



                        return (

                            <View
                                key={habit.id}
                                style={s.card}
                            >


                                <Text style={s.emoji}>
                                    {habit.emoji}
                                </Text>


                                <View style={{ flex: 1 }}>


                                    <Text style={s.name}>
                                        {habit.name}
                                    </Text>


                                    <Text style={s.small}>
                                        {completed}
                                        /30 days completed
                                    </Text>



                                    <View style={s.smallBg}>


                                        <View
                                            style={[
                                                s.smallBar,
                                                {
                                                    width:
                                                        `${(completed / 30) * 100}%`
                                                }
                                            ]}
                                        />


                                    </View>



                                </View>


                            </View>

                        );

                    }
                )
            }



        </ScrollView>

    );

}




function Box({
    number,
    text
}) {

    return (

        <View style={s.box}>

            <Text style={s.number}>
                {number}
            </Text>


            <Text style={s.text}>
                {text}
            </Text>


        </View>

    );

}





const s = StyleSheet.create({


    container: {
        padding: 20,
        paddingBottom: 120,
    },



    hero: {
        backgroundColor: colors.card,
        borderRadius: 30,
        padding: 25,
    },



    heroTitle: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "800",
    },



    percent: {
        color: colors.accent,
        fontSize: 55,
        fontWeight: "900",
        marginTop: 10,
    },



    subtitle: {
        color: colors.muted,
    },



    barBg: {
        height: 12,
        backgroundColor: "#222",
        borderRadius: 10,
        marginTop: 20,
        overflow: "hidden",
    },



    bar: {
        height: "100%",
        backgroundColor: colors.accent,
    },




    title: {
        color: colors.text,
        fontSize: 22,
        fontWeight: "900",
        marginTop: 25,
        marginBottom: 15,
    },




    calendar: {
        backgroundColor: colors.card,
        padding: 18,
        borderRadius: 25,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },



    day: {
        width: 18,
        height: 18,
        borderRadius: 5,
    },



    empty: {
        backgroundColor: "#222",
    },



    low: {
        backgroundColor: "#315d3a",
    },



    medium: {
        backgroundColor: "#43a047",
    },



    high: {
        backgroundColor: colors.accent,
    },





    stats: {
        flexDirection: "row",
        gap: 10,
        marginTop: 20,
    },



    box: {
        flex: 1,
        backgroundColor: colors.card,
        padding: 16,
        borderRadius: 22,
    },



    number: {
        color: colors.text,
        fontSize: 25,
        fontWeight: "900",
    },



    text: {
        color: colors.muted,
        fontSize: 12,
        marginTop: 5,
    },





    card: {
        backgroundColor: colors.card,
        padding: 18,
        borderRadius: 22,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },



    emoji: {
        fontSize: 32,
        marginRight: 15,
    },



    name: {
        color: colors.text,
        fontWeight: "800",
        fontSize: 16,
    },



    small: {
        color: colors.muted,
        marginTop: 5,
        fontSize: 12,
    },



    smallBg: {
        height: 8,
        backgroundColor: "#222",
        borderRadius: 10,
        marginTop: 10,
        overflow: "hidden",
    },



    smallBar: {
        height: "100%",
        backgroundColor: colors.accent,
    },



});