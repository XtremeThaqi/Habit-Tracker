import { ScrollView, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Screen from "../../src/components/Screen";
import RoundButton from "../../src/components/RoundButton";
import BottomButton from "../../src/components/BottomButton";
import DetailsTop from "../../src/components/DetailsTop";
import YearDots from "../../src/components/YearDots";
import HabitMissing from "../../src/components/HabitMissing";
import { useHabits } from "../../src/context/HabitContext";
import { createStyles } from "../../src/utils/createStyles";
import { isCompletedOnDate, today } from "../../src/utils/dates";

export default function HabitDetails() {
    const s = useStyles();
    const { id } = useLocalSearchParams();
    const { habits, completeHabit } = useHabits();
    const habit = habits.find((h) => h.id.toString() === id);

    if (!habit) return <HabitMissing />;

    const done = isCompletedOnDate(habit, today());

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace("/(tabs)");
    };

    return (
        <Screen>
            <View style={s.header}>
                <RoundButton icon="chevron-left" label="Back" onPress={goBack} />
                <RoundButton icon="pencil-outline" label="Edit habit" onPress={() => router.push(`/edit/${habit.id}`)} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                <DetailsTop habit={habit} />
                <YearDots habit={habit} />
            </ScrollView>

            <BottomButton
                title={done ? "Done today" : "Mark today as done"}
                icon={done ? "check" : null}
                outline={!done}
                onPress={() => completeHabit(habit.id)}
            />
        </Screen>
    );
}

const useStyles = createStyles(() => ({
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 10,
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: 12,
    },
}));
