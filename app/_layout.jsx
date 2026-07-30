import {
    Stack,
    router,
} from "expo-router";

import {
    useEffect,
} from "react";

import {
    GestureHandlerRootView,
} from "react-native-gesture-handler";

import {
    AuthProvider,
    useAuth,
} from "../src/context/AuthContext";

import {
    HabitProvider,
    useHabits,
} from "../src/context/HabitContext";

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
        user,
        loading,
    } = useAuth();

    const {
        achievementPopup,
        setAchievementPopup,
    } = useHabits();

    useEffect(() => {
        if (loading) return;

        if (!user) {
            router.replace("/login");
        }
    }, [
        user,
        loading,
    ]);

    if (loading) {
        return null;
    }

    return (
        <>
            <Stack
                screenOptions={{
                    headerShown: false,
                }}
            />

            {
                achievementPopup && (
                    <AchievementPopup
                        achievement={achievementPopup}
                        onClose={() =>
                            setAchievementPopup(null)
                        }
                    />
                )
            }
        </>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView
            style={{
                flex: 1,
            }}
        >
            <AuthProvider>
                <HabitProvider>
                    <AppContent />
                </HabitProvider>
            </AuthProvider>
        </GestureHandlerRootView>
    );
}