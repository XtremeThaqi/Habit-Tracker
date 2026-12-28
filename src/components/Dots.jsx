import { View } from "react-native";
import Drop from "./Drop";
import { useLook } from "../context/LookContext";
import { formatDate, getDoneDays, isPlanned, today } from "../utils/dates";

const GAP = 4;

// a row of dots, one per colour. Without a size they fill the width.
// with a dropHabit the last dot falls into its place when that habit is done.
// isTiny says for each dot if it is only a point, for a day off
export default function Dots({ colors, size, height = 10, dropHabit, isTiny = [] }) {
    const { dotRadius } = useLook().look;
    const row = size
        ? { justifyContent: "space-between", maxWidth: colors.length * (size + GAP) - GAP }
        : { gap: 3 };
    const dot = size ? { width: size, height: size } : { flex: 1, height };

    return (
        <View style={[{ flexDirection: "row" }, row]}>
            {colors.map((color, i) => {
                const style = [dot, { borderRadius: dotRadius, backgroundColor: color }];
                if (isTiny[i]) return <View key={i} style={[style, { transform: [{ scale: 0.4 }] }]} />;
                if (dropHabit && i === colors.length - 1) return <Drop key={i} habit={dropHabit} style={style} />;
                return <View key={i} style={style} />;
            })}
        </View>
    );
}

export function DayDots({ habit, days, size, drop }) {
    const { colors } = useLook().look;
    const created = formatDate(habit.created_at);
    const doneDays = getDoneDays(habit);

    const isOff = (day) => day >= created && !doneDays.has(day) && !isPlanned(habit, day);

    const getColor = (day) => {
        if (doneDays.has(day)) return day === today() ? colors.accent : colors.done;
        if (isOff(day)) return colors.missed;
        return day < created ? colors.weak : colors.faint;
    };

    return <Dots colors={days.map(getColor)} size={size} dropHabit={drop && habit} isTiny={days.map(isOff)} />;
}
