import { View } from "react-native";
import Animated, { Easing, useAnimatedStyle } from "react-native-reanimated";
import { useLook } from "../../context/LookContext";
import { getPart } from "../../utils/motion";

const curve = Easing.bezierFn(0.2, 0.9, 0.3, 1.1); // a bit too high, and back

function Bar({ part, clock, delay, style }) {
    const growStyle = useAnimatedStyle(() => ({
        transform: [{ scaleY: clock ? getPart(clock.value, delay, 600, curve) : 1 }],
    }));

    return <Animated.View style={[{ flex: 1, height: `${part * 100}%`, transformOrigin: "bottom" }, style, growStyle]} />;
}

// Monday to Sunday, the best day has the accent colour. They grow one after another, or are just there without a clock
export default function WeekBars({ week, height, gap, radius, color, opacity, clock, step }) {
    const look = useLook().look;
    const borderRadius = Math.min(look.radius, radius);

    return (
        <View style={{ height, flexDirection: "row", alignItems: "flex-end", gap }}>
            {week.days.map(({ date, done, total }, i) => {
                if (total === 0) return <View key={date} style={{ flex: 1 }} />;
                if (done === 0) return <View key={date} style={{ flex: 1, height: 4, backgroundColor: look.colors.faint }} />;
                const style = i === week.bestDay ? { backgroundColor: look.colors.accent } : { backgroundColor: color, opacity };
                return <Bar key={date} part={done / total} clock={clock} delay={i * step} style={[{ borderRadius }, style]} />;
            })}
        </View>
    );
}
