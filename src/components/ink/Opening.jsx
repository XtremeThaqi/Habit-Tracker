import { View, useWindowDimensions } from "react-native";
import Animated, { Easing, useAnimatedStyle } from "react-native-reanimated";
import Slash from "./Slash";
import Text from "../Text";
import Up from "../Up";
import { createStyles } from "../../utils/createStyles";
import { getPart, useClock } from "../../utils/motion";

const easeIn = Easing.in(Easing.quad);

// the slash cuts in and the h comes up
export default function Opening({ onEnd }) {
    const s = useStyles();
    const clock = useClock(1350, false, onEnd);
    const size = 260 * Math.min(1, useWindowDimensions().width / 390);

    const goneStyle = useAnimatedStyle(() => {
        const part = getPart(clock.value, 1080, 270, easeIn);
        return { opacity: 1 - part, transform: [{ scale: 1 + part * 0.25 }] };
    });

    return (
        <View style={s.screen}>
            <Animated.View style={[s.letters, goneStyle]}>
                <Up clock={clock} delay={320}>
                    <Text style={[s.letter, { fontSize: size, marginRight: size * -0.07 }]} allowFontScaling={false}>h</Text>
                </Up>
                <Slash clock={clock} delay={50} size={size} />
            </Animated.View>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    screen: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: colors.bg,
    },

    letters: {
        flexDirection: "row",
        justifyContent: "center",
    },

    letter: {
        color: colors.text,
        fontFamily: fonts.bold,
    },
}));
