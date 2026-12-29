import { useEffect, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { useIsFocused } from "expo-router";
import Animated, {
    Easing, cancelAnimation, interpolate, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useDerivedValue,
    useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import { getPath, getPoint, trailLength, trailParts, trailX, trailY } from "./trail";
import { useOnCheck } from "../../context/HabitContext";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const MAX_CAMPS = 8;
const WALK = 900; // ms to the next camp
const PULSE = 900; // ms
const PULSE_EVERY = 4000; // ms from the start of one to the start of the next
const HEIGHT = 356;
const DOT = 27;
const RING = 80;

// the ring spreads out once
const pulse = () => withSequence(
    withTiming(0, { duration: 0 }),
    withTiming(1, { duration: PULSE, easing: Easing.out(Easing.quad) })
);

// from base camp, one camp per habit. You are at done / count of the way
export default function TrailMap({ done, count, top }) {
    const { colors, fonts } = useLook().look;
    const s = useStyles();
    const { width } = useWindowDimensions();
    const scale = width / 390;
    const [reached, setReached] = useState(done); // the camps that the dot has passed
    const [walk, setWalk] = useState({ from: done, to: done }); // the dashes stay in front of the dot while it walks
    const part = useSharedValue(done / count);
    const ring = useSharedValue(1);
    const atTop = done === count; // never on a rest day, there it is 0 of 1
    const isPulsing = useIsFocused() && atTop;

    if (walk.to !== done) setWalk({ from: walk.to, to: done });

    useEffect(() => {
        part.value = withTiming(done / count, { duration: WALK, easing: Easing.inOut(Easing.quad) });
    }, [done, count]);

    // one pulse when the dot arrives at a camp, but not at base camp
    useOnCheck((check) => {
        if (atTop) return; // the effect below does it
        ring.value = 1;
        if (check.done && done > 0) ring.value = withDelay(WALK, pulse());
    });

    // at the top it pulses again and again. With Reduce Motion withRepeat ends at once
    useEffect(() => {
        if (!isPulsing) return;
        const rest = withDelay(PULSE_EVERY - PULSE, withTiming(1, { duration: 0 }));
        ring.value = withDelay(WALK, withRepeat(withSequence(pulse(), rest), -1));
        return () => {
            cancelAnimation(ring);
            ring.value = 1;
        };
    }, [isPulsing]);

    useAnimatedReaction(
        () => Math.floor(part.value * count + 0.001),
        (camp, before) => {
            if (camp !== before) scheduleOnRN(setReached, camp);
        },
        [count]
    );

    const lineProps = useAnimatedProps(() => ({ strokeDashoffset: (1 - part.value) * trailLength }));

    const place = useDerivedValue(() => ({
        x: interpolate(part.value, trailParts, trailX),
        y: interpolate(part.value, trailParts, trailY),
    }));

    const dotStyle = useAnimatedStyle(() => {
        const { x, y } = place.value;
        return { transform: [{ translateX: (x - DOT / 2) * scale }, { translateY: (y - DOT / 2) * scale }] };
    }, [scale]);

    const textStyle = useAnimatedStyle(() => {
        const { x, y } = place.value;
        const textY = Math.min(y + 26, 318); // at the start it stays above the sheet
        return { transform: [{ translateX: (x + 20) * scale }, { translateY: (textY - 18) * scale }] };
    }, [scale]);

    const ringStyle = useAnimatedStyle(() => {
        const { x, y } = place.value;
        return {
            opacity: 1 - ring.value,
            transform: [
                { translateX: (x - RING / 2) * scale },
                { translateY: (y - RING / 2) * scale },
                { scale: interpolate(ring.value, [0, 1], [DOT / RING, 1]) },
            ],
        };
    }, [scale]);

    const camps = count > MAX_CAMPS ? [] : Array.from({ length: count - 1 }, (_, i) => i + 1);
    const start = getPoint(0);
    const summit = getPoint(1);
    const dashes = {
        fill: "none",
        stroke: colors.accent,
        strokeWidth: 3,
        strokeDasharray: "2 9",
        strokeLinecap: "round",
    };

    return (
        <View style={[s.trail, { top }]}>
            <Svg width={width} height={HEIGHT * scale} viewBox={`0 0 390 ${HEIGHT}`}>
                {done < count && <Path d={getPath(done / count, 1)} {...dashes} />}
                {walk.from < done && <Path d={getPath(walk.from / count, done / count)} {...dashes} />}
                <AnimatedPath
                    d={getPath(0, 1)}
                    fill="none"
                    stroke={colors.accent}
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeDasharray={[trailLength, trailLength]}
                    animatedProps={lineProps}
                />

                <Circle cx={start.x} cy={start.y} r={9.5} fill={colors.accent} />
                {[...camps, count].map((camp) => {
                    const { x, y } = getPoint(camp / count);
                    return (
                        <Circle
                            key={camp}
                            cx={x}
                            cy={y}
                            r={8}
                            fill={camp <= reached ? colors.accent : colors.bg}
                            stroke={colors.accent}
                            strokeWidth={3}
                        />
                    );
                })}
                <SvgText x={summit.x + 20} y={summit.y + 6} fill={colors.text} fontFamily={fonts.bold} fontSize={15}>
                    Summit
                </SvgText>
            </Svg>

            <Animated.View style={[s.ring, { width: RING * scale, height: RING * scale }, ringStyle]} />
            <Animated.View style={[s.dot, { width: DOT * scale, height: DOT * scale }, dotStyle]} />
            <Animated.View style={[s.text, textStyle]}>
                <Svg width={110 * scale} height={24 * scale} viewBox="0 0 110 24">
                    <SvgText x={0} y={18} fill={colors.accent} fontFamily={fonts.bold} fontSize={15}>
                        You are here
                    </SvgText>
                </Svg>
            </Animated.View>
        </View>
    );
}

const useStyles = createStyles(({ colors }) => ({
    trail: {
        position: "absolute",
        left: 0,
    },

    ring: {
        position: "absolute",
        borderRadius: 999,
        borderWidth: 2,
        borderColor: colors.accent,
    },

    dot: {
        position: "absolute",
        borderRadius: 999,
        backgroundColor: colors.accent,
    },

    text: {
        position: "absolute",
    },
}));
