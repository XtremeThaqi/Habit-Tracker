import Animated, {
    Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useOnCheck } from "../context/HabitContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LENGTH = 22.8; // of the line
const easeOut = Easing.out(Easing.quad);

// the round check of a habit. After a tap it pops in and its line is drawn
export default function Check({ habit, done, size, iconSize }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const scale = useSharedValue(1);
    const drawn = useSharedValue(1);

    const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    const lineProps = useAnimatedProps(() => ({ strokeDashoffset: (1 - drawn.value) * LENGTH }));

    useOnCheck((check) => {
        if (check.id !== habit.id) return;
        scale.value = 1;
        drawn.value = 1;
        if (!check.done) return;
        scale.value = withSequence(
            withTiming(0.3, { duration: 0 }),
            withTiming(1.18, { duration: 240, easing: easeOut }),
            withTiming(1, { duration: 160, easing: easeOut })
        );
        drawn.value = withSequence(
            withTiming(0, { duration: 0 }),
            withDelay(120, withTiming(1, { duration: 700, easing: easeOut }))
        );
    });

    return (
        <Animated.View style={[s.check, { width: size, height: size }, done && s.done, popStyle]}>
            {done && (
                <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
                    <AnimatedPath
                        d="M4.2 12.8L9 17.6L20.3 6.3"
                        fill="none"
                        stroke={colors.onDone}
                        strokeWidth={2}
                        strokeDasharray={[LENGTH, LENGTH]}
                        animatedProps={lineProps}
                    />
                </Svg>
            )}
        </Animated.View>
    );
}

const useStyles = createStyles(({ colors }) => ({
    check: {
        borderRadius: 999,
        borderWidth: 2,
        borderColor: colors.ring,
        alignItems: "center",
        justifyContent: "center",
    },

    done: {
        backgroundColor: colors.done,
        borderColor: colors.done,
    },
}));
