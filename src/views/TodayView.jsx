import {
    View,
    Text,
    FlatList,
    StyleSheet,
} from "react-native";

import HabitCard from "../components/HabitCard";
import { colors } from "../theme";
import { useHabits } from "../context/HabitContext";


export default function TodayView() {

    const {
        habits,
        deleteHabit
    } = useHabits();


    return (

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
                        deleteHabit(item.id)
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

    );
}



const s = StyleSheet.create({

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