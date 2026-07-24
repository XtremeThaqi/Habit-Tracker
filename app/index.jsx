import { Redirect } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { useHabits } from "../src/context/HabitContext";

export default function Index() {
    const { user, loading } = useAuth();
    const { loading: habitsLoading } = useHabits();

    if (loading || habitsLoading) {
        return null;
    }

    if (!user) {
        return <Redirect href="/login" />;
    }

    return <Redirect href="/(tabs)" />;
}