import PageState from "../../src/components/PageState";
import { useParts } from "../../src/components/parts";
import { useHabits } from "../../src/context/HabitContext";

export default function Habits() {
    const { HabitsPage, HabitRow } = useParts();
    const { habits, loading, loadError, retryLoading } = useHabits();

    return (
        <HabitsPage habits={habits}>
            {habits.length === 0 ? (
                <PageState
                    loading={loading}
                    error={loadError}
                    onRetry={retryLoading}
                    emptyText="Start your journey by creating your first habit."
                />
            ) : (
                habits.map((habit) => <HabitRow key={habit.id} habit={habit} />)
            )}
        </HabitsPage>
    );
}
