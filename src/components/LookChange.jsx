import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Flood from "./Flood";
import { useLook } from "../context/LookContext";
import { looks } from "../looks";

// a circle in the colour of the new look grows from the finger. Then the look changes under it and it fades out
export default function LookChange({ name, x, y }) {
    const { look, setLook, endChange } = useLook();
    const isNew = look.name === name;
    const part = useSharedValue(0);
    const opacity = useSharedValue(1);
    const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

    useEffect(() => {
        part.value = withTiming(1, { duration: 480, easing: Easing.bezier(0.5, 0, 0.3, 1) }, (finished) => {
            if (finished) scheduleOnRN(setLook, name);
        });
        return () => cancelAnimation(part);
    }, []);

    // this runs when the new look is drawn
    useEffect(() => {
        if (!isNew) return;
        opacity.value = withTiming(0, { duration: 400 }, (finished) => {
            if (finished) scheduleOnRN(endChange);
        });
        return () => cancelAnimation(opacity);
    }, [isNew]);

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents={isNew ? "none" : "auto"}>
            <Animated.View style={[{ flex: 1, overflow: "hidden" }, fadeStyle]}>
                <Flood x={x} y={y} color={looks[name].colors.bg} part={part} />
            </Animated.View>
        </View>
    );
}
