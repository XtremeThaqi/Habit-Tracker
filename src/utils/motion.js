import { useEffect } from "react";
import { Easing, cancelAnimation, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

// counts the milliseconds of an animation with many parts. When ended is true it is at the end
export function useClock(duration, ended, onEnd) {
    const clock = useSharedValue(ended ? duration : 0);

    useEffect(() => {
        if (ended) {
            clock.value = duration;
            return;
        }
        clock.value = withTiming(duration, { duration, easing: Easing.linear }, (finished) => {
            if (finished && onEnd) scheduleOnRN(onEnd);
        });
        return () => cancelAnimation(clock);
    }, [ended]);

    return clock;
}

// how far one part of the animation is, from 0 to 1
export function getPart(time, delay, duration, curve) {
    "worklet";
    const part = Math.min(1, Math.max(0, (time - delay) / duration));
    return curve ? curve(part) : part;
}
