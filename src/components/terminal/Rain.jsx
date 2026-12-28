import { useState } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import Animated, { interpolate, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useLook } from "../../context/LookContext";
import { getPart } from "../../utils/motion";

const COLUMNS = 15;
const ROWS = 32;
const GROUPS = 6;

function Drops({ d, delay, clock }) {
    const { accent } = useLook().look.colors;
    const blinkStyle = useAnimatedStyle(() => ({
        opacity: interpolate(getPart(clock.value, delay, 500), [0, 0.3, 1], [0, 1, 0]),
    }));

    return (
        <Animated.View style={[StyleSheet.absoluteFill, blinkStyle]}>
            <Svg width="100%" height="100%"><Path d={d} fill={accent} /></Svg>
        </Animated.View>
    );
}

// green blocks over the whole screen. Every block belongs to one group, and the groups light up one after another
export default function Rain({ clock }) {
    const { width, height } = useWindowDimensions();

    const [paths] = useState(() => {
        const stepX = (width - 8) / COLUMNS;
        const stepY = (height - 8) / ROWS;
        const paths = Array(GROUPS).fill("");
        for (let i = 0; i < COLUMNS * ROWS; i++) {
            const x = 6 + (i % COLUMNS) * stepX;
            const y = 6 + Math.floor(i / COLUMNS) * stepY;
            paths[Math.floor(Math.random() * GROUPS)] += `M${x} ${y}h${stepX - 4}v${stepY - 4}h${4 - stepX}z`;
        }
        return paths;
    });

    return paths.map((d, i) => <Drops key={i} d={d} delay={i * 160} clock={clock} />);
}
