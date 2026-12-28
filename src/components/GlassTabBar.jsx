import { useEffect, useState } from "react";
import { AccessibilityInfo, Image, Pressable, View, useColorScheme } from "react-native";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { tabs } from "../data/tabs";
import { useAuth } from "../context/AuthContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

const hasGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

// iOS says that glass is available also when the user turned it off with Reduce Transparency
function useGlass() {
    const [reduced, setReduced] = useState(false);

    useEffect(() => {
        if (!hasGlass) return;
        AccessibilityInfo.isReduceTransparencyEnabled().then(setReduced);
        const listener = AccessibilityInfo.addEventListener("reduceTransparencyChanged", setReduced);
        return () => listener.remove();
    }, []);

    return hasGlass && !reduced;
}

// the floating bar of Ink and Summit. Never put opacity on the glass or around it, iOS doesn't draw it then
export default function GlassTabBar({ active, onPress }) {
    const { user } = useAuth();
    const { look } = useLook();
    const s = useStyles();
    const glass = useGlass();
    const phoneMode = useColorScheme();
    const mode = look.dark || phoneMode === "dark" ? "dark" : "light";
    const colors = look.tabBar[mode];

    const items = tabs.map(({ name, title, icon }) => {
        const isActive = name === active;
        const color = isActive ? colors.active : colors.other;
        return (
            <Pressable
                key={name}
                style={[s.tab, isActive && { backgroundColor: colors.pill }]}
                onPress={() => onPress(name)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={title}
            >
                {name === "you" && user?.avatar ? (
                    <View style={[s.ring, isActive && { borderColor: colors.active }]}>
                        <Image key={user.avatar} source={{ uri: user.avatar }} style={s.picture} />
                    </View>
                ) : (
                    <MaterialCommunityIcons name={icon} color={color} size={24} />
                )}
                <Text style={[s.label, { color }]}>{title}</Text>
            </Pressable>
        );
    });

    if (glass) {
        return (
            <GlassView style={s.bar} glassEffectStyle="regular" colorScheme={mode}>
                {items}
            </GlassView>
        );
    }

    return <View style={[s.bar, s.normalBar, { backgroundColor: colors.fill, borderColor: colors.line }]}>{items}</View>;
}

const useStyles = createStyles(({ fonts }) => ({
    bar: {
        position: "absolute",
        bottom: 25,
        left: 24,
        right: 24,
        height: 62,
        flexDirection: "row",
        padding: 5,
        borderRadius: 31,
    },

    normalBar: {
        padding: 4,
        borderWidth: 1,
    },

    tab: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
        borderRadius: 26,
    },

    label: {
        fontFamily: fonts.semibold,
        fontSize: 11,
        lineHeight: 15,
    },

    // the margin keeps it as high as the icons
    ring: {
        margin: -3,
        padding: 1,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: "transparent",
    },

    picture: {
        width: 24,
        height: 24,
        borderRadius: 12,
    },
}));
