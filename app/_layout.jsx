import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { HabitProvider } from "../src/context/HabitContext";

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <HabitProvider>
                <Stack screenOptions={{ headerShown: false }} />
            </HabitProvider>
        </GestureHandlerRootView>
    );
}