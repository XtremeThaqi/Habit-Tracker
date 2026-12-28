import { useState } from "react";
import { Easing, useAnimatedReaction } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { withComma } from "../utils/numbers";

const easeOut = Easing.out(Easing.cubic);

// a number that counts up from 0. grow is a shared value from 0 to 1
export default function CountUp({ value, grow }) {
    const [part, setPart] = useState(0);

    useAnimatedReaction(
        () => easeOut(grow.value),
        (part, before) => {
            if (part !== before) scheduleOnRN(setPart, part);
        }
    );

    return <>{withComma(Math.round(value * part))}</>;
}
