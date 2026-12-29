import { useEffect, useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { usePathname } from "expo-router";
import { useFonts } from "expo-font";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { SchibstedGrotesk_400Regular } from "@expo-google-fonts/schibsted-grotesk/400Regular";
import { SchibstedGrotesk_700Bold } from "@expo-google-fonts/schibsted-grotesk/700Bold";
import { looks } from "../looks";

const PHONE = { width: 390, height: 844 };
const BORDER = 9;
const insets = { top: 47, bottom: 0, left: 0, right: 0 }; // like on an iPhone

// the app in the phone is an iframe of the same website, so for the app the window is as big as a phone
const isInPhone = !!window.frameElement;

export default function Website({ children }) {
    const { width, height } = useWindowDimensions();

    if (isInPhone) return <InPhone>{children}</InPhone>;

    // a real phone that is turned to the side is wide, but it still shows only the app
    const isPhone = width < 500 || (height < 500 && window.matchMedia("(pointer: coarse)").matches);
    return isPhone ? children : <PcPage width={width} height={height} />;
}

// the address of the page follows the app, so a reload opens the same page again
function InPhone({ children }) {
    const path = usePathname();

    useEffect(() => {
        window.parent.history.replaceState(null, "", path);
    }, [path]);

    return <SafeAreaInsetsContext.Provider value={insets}>{children}</SafeAreaInsetsContext.Provider>;
}

function PcPage({ width, height }) {
    const [address] = useState(window.location.pathname + window.location.search);
    const [fontsLoaded, fontsError] = useFonts({ SchibstedGrotesk_400Regular, SchibstedGrotesk_700Bold });
    const isWide = width >= 900;
    const scale = Math.min(1, (height - 58) / (PHONE.height + BORDER * 2));

    return (
        <View style={[s.page, { gap: Math.min(112, width * 0.08) }]}>
            {isWide && (
                <View style={[s.info, !fontsLoaded && !fontsError && s.hidden]}>
                    <Text style={s.logo} aria-label="Habit">h<Text style={s.slash}>/</Text></Text>
                    <Text style={s.title} role="heading">Small habits,{"\n"}every day.</Text>
                    <Text style={s.text}>
                        An app for iPhone and Android, made with React Native. This is the real app, so tap around.
                    </Text>
                </View>
            )}
            <View style={{ width: (PHONE.width + BORDER * 2) * scale, height: (PHONE.height + BORDER * 2) * scale }}>
                <View style={[s.phone, { transform: [{ scale }] }]}>
                    <iframe src={address} title="Habit" style={{ ...PHONE, border: 0, display: "block" }} />
                    <View style={s.frame} />
                </View>
            </View>
        </View>
    );
}

const { colors, fonts } = looks.ink;

const s = StyleSheet.create({
    page: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
        backgroundColor: "#E4E6EA",
    },

    info: {
        flexShrink: 1,
        width: 400,
    },

    hidden: {
        opacity: 0,
    },

    logo: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 128,
        letterSpacing: -9,
        marginLeft: -6,
        marginVertical: -27,
    },

    slash: {
        color: colors.accent,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 44,
        lineHeight: 47,
        letterSpacing: -1.6,
        marginTop: 34,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 19,
        lineHeight: 27,
        marginTop: 14,
        maxWidth: 370,
    },

    phone: {
        width: PHONE.width + BORDER * 2,
        height: PHONE.height + BORDER * 2,
        padding: BORDER,
        borderRadius: 56,
        overflow: "hidden",
        backgroundColor: colors.text,
        boxShadow: "0 24px 60px rgba(12, 12, 14, 0.22)",
        transformOrigin: "top left",
    },

    // 1 px over the app, or a light line shines through at the edge of a dark page
    frame: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        borderWidth: BORDER + 1,
        borderColor: colors.text,
        borderRadius: 56,
        pointerEvents: "none",
    },
});
