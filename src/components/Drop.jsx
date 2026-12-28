import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useOnCheck } from "../context/HabitContext";

const curve = Easing.bezier(0.4, 0, 0.6, 1.2);

// the dot of today falls into its place when the habit is done
export default function Drop({ habit, style }) {
    const part = useSharedValue(1);

    const dropStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: interpolate(part.value, [0, 0.7, 1], [-34, 2, 0]) },
            { scale: interpolate(part.value, [0, 0.7, 1], [2.2, 1.5, 1]) },
        ],
    }));

    useOnCheck(({ id, done }) => {
        if (id !== habit.id) return;
        part.value = done ? 0 : 1;
        if (done) part.value = withTiming(1, { duration: 500, easing: curve });
    });

    return <Animated.View style={[style, dropStyle]} />;
}
