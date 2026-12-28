import Animated, { Easing, useAnimatedStyle } from "react-native-reanimated";
import { getPart } from "../utils/motion";

const curve = Easing.bezierFn(0.2, 0.8, 0.3, 1);

// comes up and fades in, delay ms after the clock started
export default function Up({ clock, delay, style, children }) {
    const upStyle = useAnimatedStyle(() => {
        const part = getPart(clock.value, delay, 500, curve);
        return { opacity: part, transform: [{ translateY: (1 - part) * 22 }] };
    });

    return <Animated.View style={[style, upStyle]}>{children}</Animated.View>;
}
