import { Redirect } from "expo-router";
import { useHabits } from "../src/context/HabitContext";

export default function Index() {
    const { ready, onboarded } = useHabits();
    if (!ready) return null;

    return (
        <Redirect
            href={
                onboarded
                    ? "/(tabs)"
                    : "/welcome"
            }
        />
    );
}