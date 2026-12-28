import { useEffect, useRef, useState } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import TextField from "./TextField";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { units } from "../utils/goals";

const MINUTES = [15, 25, 45, 60];

// goes on while the finger stays on it
function StepButton({ icon, label, onStep }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const timer = useRef(null);

    const stop = () => clearInterval(timer.current);
    const hold = () => {
        onStep();
        timer.current = setInterval(onStep, 80);
    };

    useEffect(() => stop, []);

    return (
        <Pressable
            style={s.step}
            onPress={onStep}
            onLongPress={hold}
            onPressOut={stop}
            delayLongPress={350}
            accessibilityRole="button"
            accessibilityLabel={label}
        >
            <MaterialCommunityIcons name={icon} size={22} color={colors.text} />
        </Pressable>
    );
}

function Chip({ title, chosen, onPress, label = title }) {
    const { unitSpace } = useLook().look.sizes;
    const s = useStyles();
    const small = useWindowDimensions().width < 400; // so all units fit in one line

    return (
        <Pressable
            style={[s.chip, { paddingHorizontal: unitSpace - (small ? 2 : 0) }, chosen && s.chosen]}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen }}
            accessibilityLabel={label}
        >
            <Text style={[s.chipText, chosen && s.chosenText]}>{title}</Text>
        </Pressable>
    );
}

// the number and the unit of a count. onType gets true when the field for an own word opens, and false when it closes
export function CountCard({ value, onChange, unit, onUnit, onType }) {
    const s = useStyles();
    const [isTyping, setIsTyping] = useState(false);
    const ownUnit = units.includes(unit) ? "" : unit;

    useEffect(() => {
        onType(isTyping);
        return () => onType(false);
    }, [isTyping]);

    const type = () => {
        setIsTyping(true);
        if (!ownUnit) onUnit("");
    };

    const stopTyping = () => {
        setIsTyping(false);
        onUnit((unit) => unit.trim() || units[0]);
    };

    const pick = (item) => {
        setIsTyping(false);
        onUnit(item);
    };

    return (
        <Goal title="Goal each day" value={value} onChange={onChange} step={1} min={1} max={999}>
            {units.map((item) => <Chip key={item} title={item} chosen={item === unit} onPress={() => pick(item)} />)}
            {isTyping ? (
                <TextField
                    value={unit}
                    onChangeText={onUnit}
                    onBlur={stopTyping}
                    placeholder="Your word"
                    accessibilityLabel="Your own word"
                    maxLength={12}
                    autoFocus
                    autoCapitalize="none"
                    returnKeyType="done"
                    style={[s.chip, s.field]}
                />
            ) : (
                <Chip title={ownUnit || "+"} label={ownUnit || "Own word"} chosen={!!ownUnit} onPress={type} />
            )}
        </Goal>
    );
}

export function MinutesCard({ value, onChange }) {
    return (
        <Goal title="Minutes" value={value} onChange={onChange} step={5} min={5} max={180}>
            {MINUTES.map((item) => (
                <Chip key={item} title={item} label={`${item} minutes`} chosen={item === value} onPress={() => onChange(item)} />
            ))}
        </Goal>
    );
}

function Goal({ title, value, onChange, step, min, max, children }) {
    const s = useStyles();
    const change = (by) => onChange((value) => Math.min(max, Math.max(min, value + by)));

    return (
        <View style={s.card}>
            <View style={s.top}>
                <Text style={s.title}>{title}</Text>
                <StepButton icon="minus" label="Less" onStep={() => change(-step)} />
                <Text style={s.number} allowFontScaling={false}>{value}</Text>
                <StepButton icon="plus" label="More" onStep={() => change(step)} />
            </View>
            <View style={s.chips}>{children}</View>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, radius, card, buttonRadius }) => ({
    card: {
        ...card,
        marginTop: 10,
        paddingTop: 12,
        paddingBottom: 14,
        paddingLeft: 16,
        paddingRight: 14,
    },

    top: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },

    title: {
        flex: 1,
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 17,
    },

    step: {
        width: 42,
        height: 42,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: Math.min(buttonRadius, 21),
        borderWidth: radius ? 1.5 : 1,
        borderColor: colors.ring,
    },

    number: {
        minWidth: 58,
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: 28,
        letterSpacing: -1,
        textAlign: "center",
    },

    chips: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: radius ? 6 : 5,
        marginTop: 12,
    },

    chip: {
        height: 36,
        justifyContent: "center",
        borderRadius: Math.min(buttonRadius, 18),
        borderWidth: 1,
        borderColor: colors.line,
    },

    chosen: {
        backgroundColor: colors.done,
        borderColor: colors.done,
    },

    chipText: {
        color: colors.text,
        fontFamily: fonts.chip,
        fontSize: 14,
    },

    chosenText: {
        color: colors.onDone,
    },

    field: {
        width: 130,
        paddingHorizontal: 13,
        paddingVertical: 0,
        color: colors.text,
        fontFamily: fonts.chip,
        fontSize: 14,
        borderColor: colors.outline,
        outlineStyle: "none", // web only
    },
}));
