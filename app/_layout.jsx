import { useEffect, useState } from "react";
import { DefaultTheme, SplashScreen, Stack, ThemeProvider, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as Notifications from "expo-notifications";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SchibstedGrotesk_400Regular } from "@expo-google-fonts/schibsted-grotesk/400Regular";
import { SchibstedGrotesk_500Medium } from "@expo-google-fonts/schibsted-grotesk/500Medium";
import { SchibstedGrotesk_600SemiBold } from "@expo-google-fonts/schibsted-grotesk/600SemiBold";
import { SchibstedGrotesk_700Bold } from "@expo-google-fonts/schibsted-grotesk/700Bold";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import { JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono/500Medium";
import { JetBrainsMono_600SemiBold } from "@expo-google-fonts/jetbrains-mono/600SemiBold";
import { JetBrainsMono_700Bold } from "@expo-google-fonts/jetbrains-mono/700Bold";
import { Archivo_400Regular } from "@expo-google-fonts/archivo/400Regular";
import { Archivo_500Medium } from "@expo-google-fonts/archivo/500Medium";
import { Archivo_600SemiBold } from "@expo-google-fonts/archivo/600SemiBold";
import { Archivo_700Bold } from "@expo-google-fonts/archivo/700Bold";
import { Archivo_800ExtraBold } from "@expo-google-fonts/archivo/800ExtraBold";
import { LookProvider, useLook } from "../src/context/LookContext";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { HabitProvider, useHabits } from "../src/context/HabitContext";
import { TimerProvider } from "../src/context/TimerContext";
import AchievementPopup from "../src/components/AchievementPopup";
import CountSheet from "../src/components/CountSheet";
import DayDone from "../src/components/DayDone";
import LookChange from "../src/components/LookChange";
import Opening from "../src/components/Opening";
import Question from "../src/components/Question";
import Website from "../src/components/Website";
import { TIMER_ID } from "../src/utils/notifications";
import { getOpening } from "../src/utils/opening";

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
    // the end of a timer doesn't show while the app is open
    handleNotification: async ({ request }) => {
        const show = request.identifier !== TIMER_ID;
        return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: show, shouldSetBadge: false };
    },
});

function App() {
    const { look, lookReady, opening, setOpening, change } = useLook();
    const { token, loading, profileLoading } = useAuth();
    const { achievementPopup, setAchievementPopup, dayDone, openedCount, openCount } = useHabits();
    const [fontsLoaded, fontsError] = useFonts({
        SchibstedGrotesk_400Regular,
        SchibstedGrotesk_500Medium,
        SchibstedGrotesk_600SemiBold,
        SchibstedGrotesk_700Bold,
        JetBrainsMono_400Regular,
        JetBrainsMono_500Medium,
        JetBrainsMono_600SemiBold,
        JetBrainsMono_700Bold,
        Archivo_400Regular,
        Archivo_500Medium,
        Archivo_600SemiBold,
        Archivo_700Bold,
        Archivo_800ExtraBold,
        ...MaterialCommunityIcons.font,
    });

    const [chosen, setChosen] = useState(false); // if there is an opening
    const [started, setStarted] = useState(false);

    useEffect(() => {
        if (!lookReady || loading) return;
        getOpening(look, token).then((opening) => {
            setOpening(opening);
            setChosen(true);
        });
    }, [lookReady, loading]);

    // an opening starts at once and the app loads behind it, without one the splash stays until the name is there.
    // without the fonts the app opens with the font of the phone
    const ready = chosen && (opening || !profileLoading) && (fontsLoaded || !!fontsError);

    useEffect(() => {
        if (!ready) return;
        setStarted(true);
        SplashScreen.hide();
    }, [ready]);

    useEffect(() => {
        const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
            if (response.notification.request.content.data?.habitId) router.dismissTo("/(tabs)");
        });
        return () => subscription.remove();
    }, []);

    if (!ready && !started) return null;

    // the background between two screens
    const theme = {
        ...DefaultTheme,
        dark: look.dark,
        colors: { ...DefaultTheme.colors, background: look.colors.bg },
    };

    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: look.colors.bg }}>
            <StatusBar style={look.dark ? "light" : "dark"} />
            <ThemeProvider value={theme}>
                <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Protected guard={!!token} redirectTo="login">
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen name="create" />
                        <Stack.Screen name="details/[id]" />
                        <Stack.Screen name="edit/[id]" />
                        <Stack.Screen name="timer/[id]" options={{ animation: "slide_from_bottom" }} />
                        <Stack.Screen name="account" />
                        <Stack.Screen name="change-password" />
                        <Stack.Screen name="week" options={{ animation: "fade" }} />
                    </Stack.Protected>

                    <Stack.Protected guard={!token} redirectTo="(tabs)">
                        <Stack.Screen name="login" />
                        <Stack.Screen name="register" />
                    </Stack.Protected>

                    <Stack.Screen name="privacy" />
                </Stack>
            </ThemeProvider>

            {openedCount && <CountSheet habit={openedCount} onClose={() => openCount(null)} />}

            {dayDone?.onClose && <DayDone {...dayDone} />}

            {achievementPopup && !dayDone && !openedCount && (
                <AchievementPopup
                    achievement={achievementPopup}
                    onClose={() => setAchievementPopup(null)}
                />
            )}

            {token && (opening === "full" || opening === "short") && <Opening key={look.name} />}
            {change && <LookChange key={change.id} name={change.name} x={change.x} y={change.y} />}
            <Question />
        </GestureHandlerRootView>
    );
}

export default function RootLayout() {
    return (
        <Website>
            <LookProvider>
                <AuthProvider>
                    <HabitProvider>
                        <TimerProvider>
                            <App />
                        </TimerProvider>
                    </HabitProvider>
                </AuthProvider>
            </LookProvider>
        </Website>
    );
}
