import { Redirect } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { View, ActivityIndicator } from "react-native";
import { colors } from "../src/theme";

export default function Index() {
    const { token, loading } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
                <ActivityIndicator />
            </View>
        );
    }

    if (!token) {
        return <Redirect href="/login" />;
    }

    return <Redirect href="/(tabs)" />;
}