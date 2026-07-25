import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider } from "../src/context/AuthContext";
import { HabitProvider, useHabits } from "../src/context/HabitContext";
import AchievementPopup from "../src/components/AchievementPopup";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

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
        <GestureHandlerRootView
            style={{ flex: 1 }}
        >
            <AuthProvider>
                <HabitProvider>
                    <AppContent />
                </HabitProvider>
            </AuthProvider>
        </GestureHandlerRootView>

    );
}