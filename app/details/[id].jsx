import { useLocalSearchParams } from "expo-router";
import HabitMissing from "../../src/components/HabitMissing";
import { useParts } from "../../src/components/parts";
import { useHabits } from "../../src/context/HabitContext";
import { goBack, openPage } from "../../src/utils/pages";

export default function HabitDetails() {
    const { DetailsPage } = useParts();
    const { id } = useLocalSearchParams();
    const { habits } = useHabits();
    const habit = habits.find((h) => h.id.toString() === id);

    if (!habit) return <HabitMissing />;

    return <DetailsPage habit={habit} onBack={goBack} onEdit={() => openPage(`/edit/${habit.id}`)} />;
}
