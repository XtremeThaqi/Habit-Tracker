import React, { useEffect, useRef } from "react";
import { Stack, router } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { HabitProvider, useHabits } from "../src/context/HabitContext";
import AchievementPopup from "../src/components/AchievementPopup";
import * as Notifications from "expo-notifications";
import { colors } from "../src/theme";

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

function AppContent() {
    const { token, loading } = useAuth();
    const { achievementPopup, setAchievementPopup } = useHabits();
    const isMounted = useRef(true);

    useEffect(() => {
        const subscription = Notifications.addNotificationResponseReceivedListener(response => {
            const data = response.notification.request.content.data;
            if (data?.habitId) {
                router.replace("/(tabs)");
            }
        });

        return () => subscription.remove();
    }, []);

    if (loading) {
        return null;
    }

    return (
        <>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Protected guard={!!token} redirectTo="login">
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="create" />
                    <Stack.Screen name="details/[id]" />
                    <Stack.Screen name="edit/[id]" />
                    <Stack.Screen name="welcome" />
                </Stack.Protected>

                <Stack.Protected guard={!token} redirectTo="(tabs)">
                    <Stack.Screen name="login" />
                    <Stack.Screen name="register" />
                </Stack.Protected>
            </Stack>

            {achievementPopup && (
                <AchievementPopup
                    achievement={achievementPopup}
                    onClose={() => {
                        if (isMounted.current) {
                            setAchievementPopup(null);
                        }
                    }}
                />
            )}
        </>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView
            style={{
                flex: 1,
                backgroundColor: colors.bg,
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