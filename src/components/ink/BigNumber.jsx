import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
    Easing, interpolate, useAnimatedStyle, useSharedValue, withSequence, withTiming,
} from "react-native-reanimated";
import Text from "../Text";
import { useOnCheck } from "../../context/HabitContext";
import { createStyles } from "../../utils/createStyles";

const rollCurve = Easing.bezier(0.3, 1.25, 0.4, 1); // a bit too far, and back

// "3/5" where only one part has a colour. All layers have the same letters, so the parts fit together
function Layer({ show, done, count, style }) {
    const s = useStyles();

    return (
        <Text style={[s.font, style]} allowFontScaling={false}>
            <Text style={show === "done" ? s.black : s.hidden}>{done}</Text>
            <Text style={show === "slash" ? s.orange : s.hidden}>/</Text>
            <Text style={show === "count" ? s.black : s.hidden}>{count}</Text>
        </Text>
    );
}

// the done number of today rolls to the next one, and the slash swings
export default function BigNumber({ done, count, size }) {
    const s = useStyles();
    const height = Math.round(size * 1.235); // as high as the font, so no number is cut
    const position = useSharedValue(done);
    const swing = useSharedValue(1);

    useEffect(() => {
        position.value = withTiming(done, { duration: 700, easing: rollCurve });
    }, [done]);

    useOnCheck((check) => {
        if (check.done) swing.value = withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 600 }));
    });

    const columnStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: -position.value * height }],
    }), [height]);

    const swingStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${interpolate(swing.value, [0, 0.3, 0.65, 1], [0, 16, -7, 0])}deg` }],
    }));

    // where the middle of the slash is. It is a bit more than half as wide as a number
    const before = String(done).length + 0.3;
    const slashX = (before / (before + 0.3 + String(count).length)) * 100;

    const text = {
        height,
        fontSize: size,
        letterSpacing: size * -0.068,
        paddingRight: size * 0.06, // iOS cuts the last number without this
    };

    return (
        <View
            style={{ marginLeft: size * -0.054, marginVertical: size * -0.165 }}
            accessible
            accessibilityLabel={`${done}/${count}`}
        >
            <Layer show="count" done={done} count={count} style={text} />
            <Animated.View style={[s.over, { transformOrigin: `${slashX}% 55%` }, swingStyle]}>
                <Layer show="slash" done={done} count={count} style={text} />
            </Animated.View>
            <View style={[s.over, s.window]}>
                <Animated.View style={columnStyle}>
                    {Array.from({ length: count + 1 }, (_, number) => (
                        <Layer key={number} show="done" done={number} count={count} style={text} />
                    ))}
                </Animated.View>
            </View>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    font: {
        fontFamily: fonts.bold,
    },

    hidden: {
        color: "transparent",
    },

    black: {
        color: colors.text,
    },

    orange: {
        color: colors.accent,
    },

    over: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
    },

    window: {
        overflow: "hidden",
    },
}));
