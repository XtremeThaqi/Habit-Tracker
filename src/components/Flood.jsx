import { useWindowDimensions } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

// a circle that grows from a point until it fills the screen. part is a shared value from 0 to 1
export default function Flood({ x, y, color, part }) {
    const { width, height } = useWindowDimensions();
    const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 2; // to the farthest corner
    const growStyle = useAnimatedStyle(() => ({ transform: [{ scale: part.value }] }));

    const circle = {
        position: "absolute",
        left: x - radius,
        top: y - radius,
        width: radius * 2,
        height: radius * 2,
        borderRadius: radius,
        backgroundColor: color,
    };

    return <Animated.View style={[circle, growStyle]} />;
}
