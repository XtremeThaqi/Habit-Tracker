import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

// counts from 0 to count, one step every ms. The tick is Infinity when nothing plays
export default function useTicks(ms) {
    const [tick, setTick] = useState(Infinity);
    const timer = useRef(null);
    const calm = useReducedMotion();

    const play = (count) => {
        clearInterval(timer.current);
        if (calm) return;
        let next = 0;
        setTick(0);
        timer.current = setInterval(() => {
            next++;
            if (next >= count) clearInterval(timer.current);
            setTick(next < count ? next : Infinity);
        }, ms);
    };

    useEffect(() => () => clearInterval(timer.current), []);

    return [tick, play];
}
