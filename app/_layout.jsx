import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import {
    HabitProvider,
    useHabits
} from "../src/context/HabitContext";

import AchievementPopup from "../src/components/AchievementPopup";


function AppContent() {

    const {
        achievementPopup,
        setAchievementPopup
    } = useHabits();


    return (
        <>
            <Stack
                screenOptions={{
                    headerShown: false
                }}
            />

            {achievementPopup && (
                <AchievementPopup
                    achievement={achievementPopup}
                    onClose={() =>
                        setAchievementPopup(null)
                    }
                />
            )}
        </>
    );
}


export default function RootLayout() {

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <HabitProvider>
                <AppContent />
            </HabitProvider>
        </GestureHandlerRootView>
    );
}