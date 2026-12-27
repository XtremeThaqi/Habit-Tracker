import { useEffect, useRef } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme";

// achievement = { icon, title, text }
export default function AchievementPopup({ achievement, onClose }) {
    const isMounted = useRef(true);
    const y = useSharedValue(-150);
    const x = useSharedValue(0);
    const progress = useSharedValue(100);

    const close = () => {
        if (!isMounted.current) return;
        y.value = withTiming(-150, { duration: 300 });
        setTimeout(() => {
            if (isMounted.current) onClose?.();
        }, 300);
    };

    useEffect(() => {
        isMounted.current = true;
        x.value = 0;
        y.value = withSpring(0);
        progress.value = 100;
        progress.value = withTiming(0, { duration: 4000 });

        const timeout = setTimeout(close, 4000);

        return () => {
            isMounted.current = false;
            clearTimeout(timeout);
        };
    }, [achievement]);

    const pan = usePanGesture({
        onUpdate: (event) => {
            x.value = event.translationX;
            if (event.translationY < 0) {
                y.value = event.translationY;
            }
        },
        onDeactivate: () => {
            if (Math.abs(x.value) > 80 || y.value < -50) {
                scheduleOnRN(close);
            } else {
                x.value = withSpring(0);
                y.value = withSpring(0);
            }
        },
    });

    const popupStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: x.value }, { translateY: y.value }],
    }));

    const progressStyle = useAnimatedStyle(() => ({
        width: `${progress.value}%`,
    }));

    return (
        <GestureDetector gesture={pan}>
            <Animated.View style={[s.box, popupStyle]}>
                <MaterialCommunityIcons name={achievement.icon} size={36} color={colors.orange} />
                <View style={s.text}>
                    <Text style={s.title} numberOfLines={1}>
                        {achievement.title}
                    </Text>
                    <Text style={s.sub} numberOfLines={2}>
                        {achievement.text}
                    </Text>
                    <View style={s.timer}>
                        <Animated.View style={[s.fill, progressStyle]} />
                    </View>
                </View>
            </Animated.View>
        </GestureDetector>
    );
}

const s = StyleSheet.create({
    box: {
        position: "absolute",
        top: 55,
        left: 20,
        right: 20,
        minHeight: 92,
        backgroundColor: colors.cardSecondary,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: colors.borderSoft,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        zIndex: 999,
        elevation: 15,
        shadowColor: "#000",
        shadowOpacity: 0.45,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
    },

    text: {
        flex: 1,
        minWidth: 0,
    },

    title: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "800",
    },

    sub: {
        color: colors.muted,
        marginTop: 3,
        fontSize: 13,
        lineHeight: 18,
    },

    timer: {
        height: 4,
        backgroundColor: colors.borderSoft,
        borderRadius: 2,
        marginTop: 12,
        overflow: "hidden",
    },

    fill: {
        height: "100%",
        backgroundColor: colors.orange,
        borderRadius: 2,
    },
});
