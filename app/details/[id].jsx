import { router, useLocalSearchParams } from "expo-router";
import HabitMissing from "../../src/components/HabitMissing";
import { useParts } from "../../src/components/parts";
import { useHabits } from "../../src/context/HabitContext";

export default function HabitDetails() {
    const { DetailsPage } = useParts();
    const { id } = useLocalSearchParams();
    const { habits } = useHabits();
    const habit = habits.find((h) => h.id.toString() === id);

    if (!habit) return <HabitMissing />;

    const goBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace("/(tabs)");
    };

    return (
        <DetailsPage
            habit={habit}
            onBack={goBack}
            onEdit={() => router.push(`/edit/${habit.id}`)}
        />
    );
}
