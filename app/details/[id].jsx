import { router, useLocalSearchParams } from "expo-router";
import HabitMissing from "../../src/components/HabitMissing";
import { useParts } from "../../src/components/parts";
import { useHabits } from "../../src/context/HabitContext";
import { isCompletedOnDate, today } from "../../src/utils/dates";

export default function HabitDetails() {
    const { DetailsPage } = useParts();
    const { id } = useLocalSearchParams();
    const { habits, completeHabit } = useHabits();
    const habit = habits.find((h) => h.id.toString() === id);

    if (!habit) return <HabitMissing />;

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace("/(tabs)");
    };

    return (
        <DetailsPage
            habit={habit}
            done={isCompletedOnDate(habit, today())}
            onBack={goBack}
            onEdit={() => router.push(`/edit/${habit.id}`)}
            onToggle={(event) => completeHabit(habit.id, event)}
        />
    );
}
