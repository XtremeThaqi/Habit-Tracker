import { View, useWindowDimensions } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, G } from "react-native-svg";
import MapLines from "./MapLines";
import FocusFrame from "../FocusFrame";
import Text from "../Text";
import { bigMap } from "../../data/mapLines";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const RADIUS = 140;
const HALF = 160; // of the picture, with space for the dot
const LENGTH = 2 * Math.PI * RADIUS;

// the dot walks around the circle until the time is over
export default function Focus({ time, fill, ...actions }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { width, height } = useWindowDimensions();
    const top = height * 0.403 - HALF;
    const circle = { cx: HALF, cy: HALF, r: RADIUS, strokeWidth: 10 };

    const lineProps = useAnimatedProps(() => ({ strokeDashoffset: (1 - fill.value) * LENGTH }));
    const walkStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${fill.value * 360}deg` }] }));

    return (
        <FocusFrame title={actions.habit.name} {...actions}>
            <Svg width={width} height={height} style={s.map}>
                <G transform={`translate(${width / 2 - 262} ${top + HALF - 112})`}><MapLines map={bigMap} /></G>
            </Svg>

            <View style={[s.circle, { top, left: width / 2 - HALF }]}>
                <Svg width={HALF * 2} height={HALF * 2}>
                    <Circle {...circle} fill={colors.sheet} stroke={colors.missed} />
                    <AnimatedCircle
                        {...circle}
                        fill="none"
                        stroke={colors.accent}
                        strokeLinecap="round"
                        strokeDasharray={[LENGTH, LENGTH]}
                        transform={`rotate(-90 ${HALF} ${HALF})`}
                        animatedProps={lineProps}
                    />
                </Svg>
                <Animated.View style={[s.walk, walkStyle]}><View style={s.dot} /></Animated.View>
                <View style={s.texts}>
                    <Text style={[s.time, time.length > 5 && s.longTime]} allowFontScaling={false}>{time}</Text>
                    <Text style={s.text}>to the next camp</Text>
                </View>
            </View>
        </FocusFrame>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    map: {
        position: "absolute",
        opacity: 0.55,
    },

    circle: {
        position: "absolute",
        width: HALF * 2,
        height: HALF * 2,
    },

    walk: {
        position: "absolute",
        width: HALF * 2,
        height: HALF * 2,
        alignItems: "center",
    },

    dot: {
        width: 33,
        height: 33,
        marginTop: HALF - RADIUS - 16.5,
        borderRadius: 17,
        borderWidth: 5,
        borderColor: colors.bg,
        backgroundColor: colors.accent,
    },

    texts: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: "center",
        justifyContent: "center",
    },

    time: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: 78,
        lineHeight: 86,
        letterSpacing: -3.9,
        fontVariant: ["tabular-nums"],
    },

    longTime: {
        fontSize: 66,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 17,
        marginTop: 4,
    },
}));
