import { View, useWindowDimensions } from "react-native";
import Animated, { interpolate, useAnimatedStyle } from "react-native-reanimated";
import Rings from "./Rings";
import Text from "../Text";
import Up from "../Up";
import { createStyles } from "../../utils/createStyles";
import { getPart, useClock } from "../../utils/motion";

// the lines of the map draw themselves, then the dot and the name come up
export default function Opening({ onEnd }) {
    const s = useStyles();
    const { width, height } = useWindowDimensions();
    const clock = useClock(1650, false, onEnd);
    const top = height * 0.355; // of the mountain

    const popStyle = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(getPart(clock.value, 750, 400), [0, 0.6, 1], [0.3, 1.18, 1]) }],
    }));

    return (
        <View style={s.screen}>
            <Rings x={width / 2} y={top} clock={clock} />
            <Animated.View style={[s.dot, { left: width / 2 - 14, top: top - 14 }, popStyle]} />
            <Up clock={clock} delay={600} style={[s.name, { top: height * 0.664 }]}>
                <Text style={s.text}>Habit</Text>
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

    dot: {
        position: "absolute",
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: colors.accent,
    },

    name: {
        position: "absolute",
        left: 0,
        right: 0,
    },

    text: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: 46,
        letterSpacing: -1.6,
        textAlign: "center",
    },
}));
