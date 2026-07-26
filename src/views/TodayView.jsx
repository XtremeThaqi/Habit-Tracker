import {
    FlatList,
    View,
    StyleSheet,
} from "react-native";
import HabitCard from "../components/HabitCard";
import { useHabits, today } from "../context/HabitContext";

export default function TodayView() {
    const {
        habits,
        deleteHabit,
    } = useHabits();

    return (
        <FlatList
            data={habits}
            keyExtractor={item => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.list}
            renderItem={({ item, index }) => {

                return (
                    <View style={s.row}>
                        <HabitCard
                            habit={item}
                            onDelete={() =>
                                deleteHabit(item.id)
                            }
                        />
                    </View>
                );
            }}
        />
    );
}

const s = StyleSheet.create({
    list: {
        paddingTop: 10,
        paddingBottom: 120,
    },

    row: {
        flexDirection: "row",
        marginHorizontal: 20,
        marginBottom: 12,
    },
});