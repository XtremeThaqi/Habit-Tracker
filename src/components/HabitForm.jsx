import { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Screen from "./Screen";
import RoundButton from "./RoundButton";
import BottomButton from "./BottomButton";
import TimePicker from "./TimePicker";
import Row from "./Row";
import Toggle from "./Toggle";
import { Heading } from "./Titles";
import { ICON_CATEGORIES, suggestIcon } from "../data/icons";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { DEFAULT_TIME, askForPermission } from "../utils/notifications";

const CATEGORIES = Object.keys(ICON_CATEGORIES);
const FIRST_ICON = ICON_CATEGORIES[CATEGORIES[0]][0].name;
const GAP = 9;

function findCategory(icon) {
    return CATEGORIES.find((name) => ICON_CATEGORIES[name].some((item) => item.name === icon));
}

// used by New habit and Edit habit. onSave returns false when saving fails
export default function HabitForm({ title, buttonText, errorText, habit, onSave, children }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { width } = useWindowDimensions();
    const [name, setName] = useState(habit?.name || "");
    const [icon, setIcon] = useState(habit?.emoji || FIRST_ICON);
    const [iconPicked, setIconPicked] = useState(!!habit);
    const [category, setCategory] = useState(findCategory(icon) || CATEGORIES[0]);
    const [reminderOn, setReminderOn] = useState(!!habit?.reminder_time);
    const [time, setTime] = useState(habit?.reminder_time || DEFAULT_TIME);
    const [showPicker, setShowPicker] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const isSaving = useRef(false); // the state is too slow for a fast double press
    const chips = useRef(null);
    const chipX = useRef({});

    const iconWidth = (width - 40 - GAP * 4) / 5 - 0.1; // a bit less, so five always fit

    const showChip = () => {
        chips.current?.scrollTo({ x: Math.max(0, (chipX.current[category] || 0) - 20), animated: false });
    };

    useEffect(showChip, [category]);

    const changeName = (value) => {
        setName(value);
        setError("");
        if (iconPicked) return;
        const suggested = suggestIcon(value);
        if (!suggested) return;
        setIcon(suggested);
        setCategory(findCategory(suggested) || category);
    };

    const pickIcon = (value) => {
        setIcon(value);
        setIconPicked(true);
    };

    const toggleReminder = async (value) => {
        setReminderOn(value);
        if (value && !(await askForPermission())) setReminderOn(false);
    };

    const save = async () => {
        if (isSaving.current) return;
        isSaving.current = true;
        setSaving(true);
        setError("");
        const saved = await onSave({
            name: name.trim(),
            emoji: icon,
            reminder_time: reminderOn ? time : null,
        });
        if (saved) return;
        isSaving.current = false;
        setSaving(false);
        setError(errorText);
    };

    const close = () => {
        if (router.canGoBack()) router.back();
        else router.replace("/(tabs)");
    };

    return (
        <KeyboardAvoidingView behavior="padding" style={s.keyboard}>
            <Screen>
                <View style={s.header}>
                    <RoundButton icon="close" label="Close" onPress={close} />
                    <Text style={s.title}>{title}</Text>
                    <View style={s.headerSpace} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={s.content}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                >
                    <View style={s.nameCard}>
                        <MaterialCommunityIcons name={icon} size={30} color={colors.accent} />
                        <TextInput
                            value={name}
                            onChangeText={changeName}
                            placeholder="Habit name"
                            placeholderTextColor={colors.muted}
                            maxLength={60}
                            autoFocus={!habit}
                            style={s.input}
                        />
                    </View>
                    {error ? <Text style={s.error}>{error}</Text> : null}

                    <Heading style={s.heading}>Icon</Heading>
                    <ScrollView
                        ref={chips}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        style={s.chips}
                        contentContainerStyle={s.chipsContent}
                    >
                        {CATEGORIES.map((item) => (
                            <Pressable
                                key={item}
                                onPress={() => setCategory(item)}
                                onLayout={(event) => {
                                    chipX.current[item] = event.nativeEvent.layout.x;
                                    if (item === category) showChip();
                                }}
                                style={[s.chip, category === item && s.selected]}
                            >
                                <Text style={[s.chipText, category === item && s.chipTextActive]}>{item}</Text>
                            </Pressable>
                        ))}
                    </ScrollView>

                    <View style={s.grid}>
                        {ICON_CATEGORIES[category].map((item) => {
                            const selected = icon === item.name;
                            return (
                                <Pressable
                                    key={item.name}
                                    onPress={() => pickIcon(item.name)}
                                    accessibilityRole="button"
                                    accessibilityLabel={item.name}
                                    style={[s.icon, { width: iconWidth }, selected && s.selected]}
                                >
                                    <MaterialCommunityIcons
                                        name={item.name}
                                        size={27}
                                        color={selected ? colors.onDone : colors.text}
                                    />
                                </Pressable>
                            );
                        })}
                    </View>

                    <View style={s.reminder}>
                        <Row
                            icon="bell-outline"
                            title="Remind me"
                            text={reminderOn ? `Every day at ${time}` : "Off"}
                            height={70}
                            onPress={reminderOn ? () => setShowPicker(true) : null}
                        >
                            <Toggle value={reminderOn} onChange={toggleReminder} label="Remind me" />
                        </Row>
                    </View>

                    {children}
                </ScrollView>

                <BottomButton title={buttonText} onPress={save} disabled={!name.trim()} loading={saving} />

                {showPicker && (
                    <TimePicker time={time} onPick={setTime} onClose={() => setShowPicker(false)} />
                )}
            </Screen>
        </KeyboardAvoidingView>
    );
}

const useStyles = createStyles(({ colors, fonts, radius }) => ({
    keyboard: {
        flex: 1,
        backgroundColor: colors.bg,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 10,
    },

    headerSpace: {
        width: 46,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 18,
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 14,
        paddingBottom: 12,
    },

    nameCard: {
        height: 66,
        flexDirection: "row",
        alignItems: "center",
        paddingLeft: 16,
        borderRadius: radius,
        borderWidth: 2,
        borderColor: colors.text,
        backgroundColor: colors.card,
    },

    input: {
        flex: 1,
        minWidth: 0, // web only
        height: "100%",
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 20,
        paddingHorizontal: 14,
        outlineStyle: "none", // web only
    },

    error: {
        color: colors.danger,
        fontFamily: fonts.semibold,
        fontSize: 14,
        marginTop: 10,
    },

    heading: {
        marginTop: 20,
    },

    // the chips scroll to the edge of the phone
    chips: {
        marginHorizontal: -20,
        flexGrow: 0,
    },

    chipsContent: {
        paddingHorizontal: 20,
        gap: 8,
    },

    chip: {
        height: 42,
        justifyContent: "center",
        paddingHorizontal: 16,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.card,
    },

    chipText: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 15,
    },

    chipTextActive: {
        color: colors.onDone,
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: GAP,
        marginTop: 12,
    },

    icon: {
        height: 56,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: Math.min(radius, 18),
        backgroundColor: colors.card,
    },

    // the chosen category and icon
    selected: {
        backgroundColor: colors.done,
        borderColor: colors.done,
    },

    reminder: {
        borderRadius: radius,
        backgroundColor: colors.card,
        marginTop: 18,
    },
}));
