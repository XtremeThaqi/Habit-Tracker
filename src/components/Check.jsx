import { useEffect } from "react";
import Animated, {
    Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import Bump from "./Bump";
import Text from "./Text";
import { useOnCheck } from "../context/HabitContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { getPercent, getProgress, getType, isBig } from "../utils/goals";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const LENGTH = 22.8; // of the line
const RING = 4;
const easeOut = Easing.out(Easing.quad);

// how much of a count is done, with the number or "62%" in it
function Ring({ habit, size }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const progress = getProgress(habit);
    const text = isBig(habit) ? getPercent(habit) : progress;
    const part = useSharedValue(progress / habit.target);
    const circle = { cx: size / 2, cy: size / 2, r: (size - RING) / 2, fill: "none", strokeWidth: RING };
    const length = 2 * Math.PI * circle.r;

    useEffect(() => {
        part.value = withTiming(progress / habit.target, { duration: 250, easing: easeOut });
    }, [progress, habit.target]);

    const ringProps = useAnimatedProps(() => ({
        strokeDashoffset: (1 - part.value) * length,
        strokeOpacity: part.value > 0 ? 1 : 0, // the round end is there also when the line has no length
    }));

    return (
        <>
            <Svg width={size} height={size} style={s.ring}>
                <Circle {...circle} stroke={colors.faint} />
                <AnimatedCircle
                    {...circle}
                    stroke={colors.accent}
                    strokeLinecap="round"
                    strokeDasharray={[length, length]}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    animatedProps={ringProps}
                />
            </Svg>
            <Bump habit={habit} count>
                <Text style={[s.number, (isBig(habit) || progress > 99) && s.longNumber]} allowFontScaling={false}>{text}</Text>
            </Bump>
        </>
    );
}

// the round check of a habit. After a tap it pops in and its line is drawn.
// until it is done a count shows its number and a timer the play button
export default function Check({ habit, done, size, iconSize }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const type = getType(habit);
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
        <Animated.View
            style={[s.check, { width: size, height: size }, !done && type === "metric" && s.noBorder, done && s.done, popStyle]}
        >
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
            {!done && type === "metric" && <Ring habit={habit} size={size} />}
            {!done && type === "timer" && (
                <Svg width={size * 0.38} height={size * 0.38} viewBox="0 0 16 16" style={s.play}>
                    <Path d="M1.7 0V16L14.3 8Z" fill={colors.text} />
                </Svg>
            )}
        </Animated.View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    check: {
        borderRadius: 999,
        borderWidth: 2,
        borderColor: colors.ring,
        alignItems: "center",
        justifyContent: "center",
    },

    noBorder: {
        borderWidth: 0,
    },

    done: {
        backgroundColor: colors.done,
        borderColor: colors.done,
    },

    ring: {
        position: "absolute",
        top: 0,
        left: 0,
    },

    number: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 17,
    },

    longNumber: {
        fontSize: 13,
    },

    // the middle of a triangle is more to the left
    play: {
        marginLeft: 5,
    },
}));
