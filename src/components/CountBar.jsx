import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { getCountText, getProgress } from "../utils/goals";

// - and + with "6 of 8 glasses" between them. onStep gets 1 or -1 and the tap, onType is a tap on the middle
export default function CountBar({ habit, onStep, onType, style }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const progress = getProgress(habit);
    const text = getCountText(habit);
    const size = Math.min(17, 315 / text.length); // "6,200 of 10,000 steps" gets smaller letters
    const part = useSharedValue(progress / habit.target);
    const fillStyle = useAnimatedStyle(() => ({ width: `${part.value * 100}%` }));

    useEffect(() => {
        part.value = withTiming(progress / habit.target, { duration: 250, easing: Easing.out(Easing.quad) });
    }, [progress, habit.target]);

    return (
        <View style={[s.row, style]}>
            <Pressable
                style={s.button}
                onPress={(event) => onStep(-1, event)}
                accessibilityRole="button"
                accessibilityLabel="One less"
            >
                <MaterialCommunityIcons name="minus" size={26} color={colors.text} />
            </Pressable>
            <Pressable style={s.middle} onPress={onType} accessibilityRole="button" accessibilityHint="Type how much">
                <Animated.View style={[s.fill, fillStyle]} />
                <Text style={[s.text, { fontSize: size }]} numberOfLines={1}>{text}</Text>
            </Pressable>
            <Pressable
                style={[s.button, s.plus]}
                onPress={(event) => onStep(1, event)}
                accessibilityRole="button"
                accessibilityLabel="One more"
            >
                <MaterialCommunityIcons name="plus" size={26} color={colors.onDone} />
            </Pressable>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, card, buttonRadius }) => ({
    row: {
        flexDirection: "row",
        gap: 10,
    },

    button: {
        width: sizes.button,
        height: sizes.button,
        alignItems: "center",
        justifyContent: "center",
        ...card,
        borderRadius: buttonRadius,
    },

    plus: {
        backgroundColor: colors.done,
        borderColor: colors.done,
    },

    middle: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        ...card,
        borderRadius: buttonRadius,
        overflow: "hidden",
    },

    fill: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        backgroundColor: colors.fill,
    },

    text: {
        color: colors.text,
        fontFamily: fonts.bold,
    },
}));
