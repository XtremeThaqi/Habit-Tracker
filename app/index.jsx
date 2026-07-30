import { Redirect } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { useHabits } from "../src/context/HabitContext";
import { View, ActivityIndicator } from "react-native";

export default function Index() {
    const { user, loading } = useAuth();
    const { loading: habitsLoading } = useHabits();

    if (loading || habitsLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator />
            </View>
        );
    }

    if (!user) {
        return <Redirect href="/login" />;
    }

    return <Redirect href="/(tabs)" />;
}