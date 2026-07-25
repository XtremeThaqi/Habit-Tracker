import {
    View,
    Text,
    StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../theme";


export default function HistoryCard({
    habits = [],
}) {

    const history = [];


    habits.forEach(habit => {

        habit.completions
            ?.filter(c => c.completed)
            .slice(-5)
            .forEach(c => {

                history.push({
                    habit: habit.name,
                    emoji: habit.emoji,
                    date: c.date,
                });

            });

    });


    history.sort(
        (a, b) =>
            new Date(b.date) -
            new Date(a.date)
    );


    const recent =
        history.slice(0, 5);



    return (

        <View style={styles.card}>


            {
                recent.length === 0 ?

                    <Text style={styles.empty}>
                        No activity yet
                    </Text>

                    :

                    recent.map(
                        (item, index) => (

                            <View
                                key={index}
                                style={styles.row}
                            >

                                <Text style={styles.emoji}>
                                    {item.emoji}
                                </Text>


                                <View style={styles.info}>

                                    <Text style={styles.name}>
                                        {item.habit}
                                    </Text>


                                    <Text style={styles.date}>
                                        {item.date}
                                    </Text>

                                </View>


                                <Ionicons
                                    name="checkmark-circle"
                                    size={22}
                                    color={colors.accent}
                                />

                            </View>

                        )
                    )

            }


        </View>

    );

}



const styles = StyleSheet.create({

    card: {
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 18,
    },


    row: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 14,
    },


    emoji: {
        fontSize: 28,
        marginRight: 12,
    },


    info: {
        flex: 1,
    },


    name: {
        color: colors.text,
        fontWeight: "700",
    },


    date: {
        color: colors.muted,
        fontSize: 12,
        marginTop: 3,
    },


    empty: {
        color: colors.muted,
        textAlign: "center",
        padding: 20,
    },

});