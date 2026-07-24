import { useState } from "react";
import {
    View,
    Text,
    Pressable,
    FlatList,
    Alert,
    StyleSheet,
} from "react-native";

import { router } from "expo-router";

import Screen from "../../src/components/Screen";
import HabitCard from "../../src/components/HabitCard";
import Heatmap from "../../src/components/Heatmap";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";

const views = [
    "Today",
    "Weekly",
    "Monthly",
    "Overall",
];

export default function Home() {

    const {
        habits,
        deleteHabit
    } = useHabits();


    const [view, setView] = useState("Today");


    const confirm = (id) => {

        Alert.alert(
            "Delete habit?",
            "This removes its history permanently.",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },

                {
                    text: "Delete",
                    style: "destructive",

                    onPress: () =>
                        deleteHabit(id),
                },
            ]
        );

    };



    const getCompleted = (habit) => {

        return habit.completions?.filter(
            c => c.completed
        ).length || 0;

    };



    const getHistory = (habit) => {

        return Object.fromEntries(
            (habit.completions || []).map(c => [
                c.date,
                c.completed
            ])
        );

    };



    return (

        <Screen>

            <View style={s.head}>

                <View>

                    <Text style={s.kicker}>
                        YOUR ROUTINES
                    </Text>

                    <Text style={s.title}>
                        Habits
                    </Text>

                </View>


                <Pressable
                    onPress={() => router.push("/create")}
                    style={s.add}
                >

                    <Text style={s.addText}>
                        ＋
                    </Text>

                </Pressable>

            </View>



            <View style={s.segment}>

                {views.map((v) => (

                    <Pressable
                        key={v}
                        onPress={() => setView(v)}
                        style={[
                            s.seg,
                            v === view && s.active,
                        ]}
                    >

                        <Text
                            style={[
                                s.segText,
                                v === view && s.activeText,
                            ]}
                        >
                            {v}
                        </Text>


                    </Pressable>

                ))}

            </View>




            <FlatList

                data={habits}

                showsVerticalScrollIndicator={false}

                keyExtractor={(x) =>
                    x.id.toString()
                }

                contentContainerStyle={s.list}


                renderItem={({ item, index }) => (

                    <HabitCard

                        habit={item}

                        index={index}

                        onDelete={() =>
                            confirm(item.id)
                        }

                    />

                )}



                ListEmptyComponent={

                    <View style={s.empty}>

                        <Text style={s.emptyIcon}>
                            ✦
                        </Text>


                        <Text style={s.emptyTitle}>
                            Start something good
                        </Text>


                        <Text style={s.emptyCopy}>
                            Tap the plus button to create your first habit.
                        </Text>


                    </View>

                }


            />


        </Screen>

    );

}



const s = StyleSheet.create({

    head: {
        padding: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },


    kicker: {
        color: colors.accent,
        fontWeight: "800",
        fontSize: 11,
        letterSpacing: 1,
    },


    title: {
        color: colors.text,
        fontSize: 34,
        fontWeight: "800",
        letterSpacing: -1,
    },


    add: {
        height: 38,
        width: 38,
        borderRadius: 19,
        backgroundColor: colors.card2,
        alignItems: "center",
        justifyContent: "center",
    },


    addText: {
        color: colors.accent,
        fontSize: 26,
        marginTop: -2,
    },


    segment: {
        marginHorizontal: 20,
        marginBottom: 10,
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 3,
        flexDirection: "row",
    },


    seg: {
        flex: 1,
        paddingVertical: 8,
        alignItems: "center",
        borderRadius: 9,
    },


    active: {
        backgroundColor: colors.card2,
    },


    segText: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: "600",
    },


    activeText: {
        color: colors.text,
    },


    list: {
        paddingTop: 20,
        paddingBottom: 120,
    },


    empty: {
        alignItems: "center",
        paddingTop: 115,
        paddingHorizontal: 40,
    },


    emptyIcon: {
        fontSize: 48,
        color: colors.accent,
    },


    emptyTitle: {
        color: colors.text,
        fontSize: 20,
        fontWeight: "700",
        marginTop: 14,
    },


    emptyCopy: {
        color: colors.muted,
        textAlign: "center",
        marginTop: 7,
        lineHeight: 20,
    },

});