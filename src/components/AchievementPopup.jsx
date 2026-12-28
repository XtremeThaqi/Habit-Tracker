import { useEffect, useRef } from "react";
import { View } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// achievement = { icon, title, text }
export default function AchievementPopup({ achievement, onClose }) {
    const { colors } = useLook().look;
    const s = useStyles();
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
                <View style={s.icon}>
                    <MaterialCommunityIcons name={achievement.icon} size={28} color={colors.selectedText} />
                </View>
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

const useStyles = createStyles(({ colors, fonts, sizes, card, circle, dotRadius }) => ({
    box: {
        ...card,
        position: "absolute",
        top: 55,
        left: 20,
        right: 20,
        minHeight: 92,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 16,
        zIndex: 999,
        elevation: 15,
        shadowColor: colors.shadow,
        shadowOpacity: 0.18,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 8 },
    },

    icon: {
        width: 52,
        height: 52,
        borderRadius: circle,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.selected,
    },

    text: {
        flex: 1,
        minWidth: 0,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.row,
    },

    sub: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 18,
        marginTop: 2,
    },

    timer: {
        height: 4,
        borderRadius: Math.min(dotRadius, 2),
        backgroundColor: colors.faint,
        marginTop: 10,
        overflow: "hidden",
    },

    fill: {
        height: "100%",
        borderRadius: Math.min(dotRadius, 2),
        backgroundColor: colors.accent,
    },
}));
