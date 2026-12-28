import { useEffect } from "react";
import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
    Easing, cancelAnimation, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import Rings from "./Rings";
import Button from "../Button";
import Text from "../Text";
import Up from "../Up";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getPart, useClock } from "../../utils/motion";

const easeOut = Easing.out(Easing.quad);

// a flag on the top of the mountain
export default function DayDone({ text, ended, onEnd, onClose }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const { width, height } = useWindowDimensions();
    const clock = useClock(1900, ended, onEnd);
    const wind = useSharedValue(0);
    const top = height * 0.355; // of the mountain

    useEffect(() => {
        wind.value = withRepeat(withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }), -1, true);
        return () => cancelAnimation(wind);
    }, []);

    const poleStyle = useAnimatedStyle(() => ({
        transform: [{ scaleY: getPart(clock.value, 350, 500, easeOut) }],
    }));

    const flagStyle = useAnimatedStyle(() => {
        const open = getPart(clock.value, 700, 400, easeOut);
        return {
            opacity: Math.min(1, open * 2),
            transform: [{ skewY: `${wind.value * 5}deg` }, { scaleX: open * interpolate(wind.value, [0, 1], [1, 0.94]) }],
        };
    });

    return (
        <View style={s.screen}>
            <Rings x={width / 2} y={top} clock={clock} />
            <View style={[s.top, { left: width / 2 - 12, top: top - 12 }]} />
            <Animated.View style={[s.pole, { left: width / 2 - 2.5, top: top - 106 }, poleStyle]} />
            <Animated.View style={[s.flag, { left: width / 2 + 2.5, top: top - 108 }, flagStyle]}>
                <Svg width={76} height={62} viewBox="0 -6 76 62">
                    <Path d="M0 0C22 -12 40 12 74 0V44C40 56 22 32 0 44Z" fill={colors.accent} />
                </Svg>
            </Animated.View>

            <View style={[s.content, { top: Math.min(height * 0.592, height - 320) }]}>
                <Up clock={clock} delay={1000}><Text style={s.title}>You reached{"\n"}the top</Text></Up>
                <Up clock={clock} delay={1200}><Text style={s.text}>{text}</Text></Up>
            </View>

            <Up clock={clock} delay={1400} style={[s.close, { bottom: Math.max(bottom, 26) }]}>
                <Button title="Close" onPress={onClose} />
            </Up>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    screen: {
        flex: 1,
        overflow: "hidden",
        backgroundColor: colors.bg,
    },

    top: {
        position: "absolute",
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: colors.accent,
    },

    pole: {
        position: "absolute",
        width: 5,
        height: 108,
        borderRadius: 3,
        backgroundColor: colors.text,
        transformOrigin: "bottom",
    },

    flag: {
        position: "absolute",
        transformOrigin: "left",
    },

    content: {
        position: "absolute",
        left: 20,
        right: 20,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: 44,
        lineHeight: 48,
        letterSpacing: -1.4,
        textAlign: "center",
    },

    text: {
        color: colors.soft,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 26,
        textAlign: "center",
        marginTop: 12,
        paddingHorizontal: 14,
    },

    close: {
        position: "absolute",
        left: 20,
        right: 20,
    },
}));
