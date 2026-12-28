import { View } from "react-native";
import { useLook } from "../context/LookContext";
import { formatDate, getDoneDays, today } from "../utils/dates";

const GAP = 4;

// a row of dots, one per colour. Without a size they fill the width
export default function Dots({ colors, size, height = 10 }) {
    const { dotRadius } = useLook().look;
    const row = size
        ? { justifyContent: "space-between", maxWidth: colors.length * (size + GAP) - GAP }
        : { gap: 3 };
    const dot = size ? { width: size, height: size } : { flex: 1, height };

    return (
        <View style={[{ flexDirection: "row" }, row]}>
            {colors.map((color, i) => (
                <View key={i} style={[dot, { borderRadius: dotRadius, backgroundColor: color }]} />
            ))}
        </View>
    );
}

export function DayDots({ habit, days, size }) {
    const { colors } = useLook().look;
    const created = formatDate(habit.created_at);
    const doneDays = getDoneDays(habit);

    const getColor = (day) => {
        if (doneDays.has(day)) return day === today() ? colors.accent : colors.done;
        return day < created ? colors.weak : colors.faint;
    };

    return <Dots colors={days.map(getColor)} size={size} />;
}
