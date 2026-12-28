import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useOnCheck } from "../context/HabitContext";

// jumps a little when the habit is done, or any habit when there is none
export default function Bump({ habit, size = 1.28, style, children }) {
    const scale = useSharedValue(1);
    const bumpStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    useOnCheck(({ id, done }) => {
        if (!done || (habit && habit.id !== id)) return;
        scale.value = withSequence(withTiming(size, { duration: 150 }), withTiming(1, { duration: 230 }));
    });

    return <Animated.View style={[style, bumpStyle]}>{children}</Animated.View>;
}
