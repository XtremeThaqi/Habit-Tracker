import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

const directions = { top: ["translateY", -1], bottom: ["translateY", 1], left: ["translateX", -1] };

// shows its children from one side to the other. part is a shared value from 0 to 1.
// the window and the children move against each other, so the children stay where they are
export default function Reveal({ part, from, style, children }) {
    const [axis, side] = directions[from];

    const windowStyle = useAnimatedStyle(() => ({
        transform: [{ [axis]: `${(1 - part.value) * side * 100}%` }],
    }));
    const childStyle = useAnimatedStyle(() => ({
        transform: [{ [axis]: `${(part.value - 1) * side * 100}%` }],
    }));

    return (
        <View style={style}>
            <Animated.View style={[{ overflow: "hidden" }, windowStyle]}>
                <Animated.View style={childStyle}>{children}</Animated.View>
            </Animated.View>
        </View>
    );
}
