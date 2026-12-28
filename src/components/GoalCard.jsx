import { useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, View, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import TextField from "./TextField";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { units } from "../utils/goals";
import { getDigits } from "../utils/numbers";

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

// tells the form when a field opens and closes, so the keyboard doesn't hide it
function useOnType(isTyping, onType) {
    useEffect(() => {
        if (!isTyping) return;
        onType(1);
        return () => onType(-1);
    }, [isTyping]);
}

// the number and the unit of a count. onType gets 1 when a field opens, and -1 when it closes
export function CountCard({ value, onChange, unit, onUnit, onType }) {
    const s = useStyles();
    const [isTyping, setIsTyping] = useState(false);
    const ownUnit = units.includes(unit) ? "" : unit;

    useOnType(isTyping, onType);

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
        <Goal title="Goal" value={value} onChange={onChange} onType={onType} step={1} max={99999}>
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

export function MinutesCard({ value, onChange, onType }) {
    const pick = (item) => {
        Keyboard.dismiss();
        onChange(item);
    };

    return (
        <Goal title="Minutes" value={value} onChange={onChange} onType={onType} step={5} max={999}>
            {MINUTES.map((item) => (
                <Chip key={item} title={item} label={`${item} minutes`} chosen={item === value} onPress={() => pick(item)} />
            ))}
        </Goal>
    );
}

// the number can be typed, or changed with - and +. Every change goes to the form at once
function Goal({ title, value, onChange, onType, step, max, children }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const [isTyping, setIsTyping] = useState(false);
    const [text, setText] = useState(null); // what the user typed, or null to show the value
    const oldValue = useRef(value); // an empty field goes back to it

    useOnType(isTyping, onType);

    const type = (newText) => {
        const digits = getDigits(newText);
        if (text === null) oldValue.current = value;
        setText(digits);
        onChange(digits ? Math.max(1, Number(digits)) : oldValue.current);
    };

    const stopTyping = () => {
        setIsTyping(false);
        setText(null);
    };

    const change = (getNext) => {
        setText(null);
        onChange((value) => Math.min(max, Math.max(1, getNext(value))));
    };

    // minutes go to the next 5, so 37 goes to 35 or 40
    const less = () => change((value) => (Math.ceil(value / step) - 1) * step);
    const more = () => change((value) => (Math.floor(value / step) + 1) * step);

    return (
        <View style={s.card}>
            <View style={s.top}>
                <Text style={s.title}>{title}</Text>
                <StepButton icon="minus" label="Less" onStep={less} />
                <TextField
                    value={text ?? String(value)}
                    onChangeText={type}
                    onFocus={() => setIsTyping(true)}
                    onBlur={stopTyping}
                    keyboardType="number-pad"
                    returnKeyType="done"
                    maxLength={String(max).length}
                    selectTextOnFocus
                    selectionColor={colors.accent}
                    allowFontScaling={false}
                    accessibilityLabel={title}
                    style={[s.number, max > 999 && s.longNumber, isTyping && s.openNumber]}
                />
                <StepButton icon="plus" label="More" onStep={more} />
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
        width: 84,
        height: 42,
        paddingHorizontal: 0,
        paddingVertical: 0,
        borderRadius: Math.min(radius, 14),
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.bg,
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: 28,
        letterSpacing: -1,
        textAlign: "center",
        outlineStyle: "none", // web only
    },

    longNumber: {
        width: 104,
    },

    openNumber: {
        borderWidth: 2,
        borderColor: colors.outline,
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
