import { useEffect, useRef, useState } from "react";
import {
    View, Text, TextInput, Pressable, ScrollView, StyleSheet, Switch,
    KeyboardAvoidingView, useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Screen from "./Screen";
import RoundButton from "./RoundButton";
import BottomButton from "./BottomButton";
import TimePicker from "./TimePicker";
import { ICON_CATEGORIES, suggestIcon } from "../data/icons";
import { askForPermission } from "../utils/notifications";
import { colors } from "../theme";

const CATEGORIES = Object.keys(ICON_CATEGORIES);
const FIRST_ICON = ICON_CATEGORIES[CATEGORIES[0]][0].name;
const GAP = 10;

function findCategory(icon) {
    return CATEGORIES.find((name) => ICON_CATEGORIES[name].some((item) => item.name === icon));
}

// used by New habit and Edit habit. onSave returns false when saving fails
export default function HabitForm({ title, buttonText, errorText, habit, onSave, children }) {
    const { width } = useWindowDimensions();
    const [name, setName] = useState(habit?.name || "");
    const [icon, setIcon] = useState(habit?.emoji || FIRST_ICON);
    const [iconPicked, setIconPicked] = useState(!!habit);
    const [category, setCategory] = useState(findCategory(icon) || CATEGORIES[0]);
    const [reminderOn, setReminderOn] = useState(!!habit?.reminder_time);
    const [time, setTime] = useState(habit?.reminder_time || "20:00");
    const [showPicker, setShowPicker] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const isSaving = useRef(false); // the state is too slow for a fast double press
    const chips = useRef(null);
    const chipX = useRef({});

    const iconWidth = Math.floor((width - 40 - GAP * 4) / 5);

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

                <View style={s.body}>
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={s.content}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="on-drag"
                    >
                        <View style={s.nameCard}>
                            <MaterialCommunityIcons name={icon} size={30} color={colors.orange} />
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

                        <Text style={s.label}>Icon</Text>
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
                                    style={[s.chip, category === item && s.chipActive]}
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
                                        style={[s.icon, { width: iconWidth }, selected && s.iconSelected]}
                                    >
                                        <MaterialCommunityIcons
                                            name={item.name}
                                            size={28}
                                            color={selected ? colors.orange : colors.text}
                                        />
                                    </Pressable>
                                );
                            })}
                        </View>

                        <View style={s.reminder}>
                            <Pressable
                                style={s.reminderInfo}
                                disabled={!reminderOn}
                                onPress={() => setShowPicker(true)}
                            >
                                <MaterialCommunityIcons name="bell-outline" size={24} color={colors.muted} />
                                <View>
                                    <Text style={s.reminderTitle}>Remind me</Text>
                                    <Text style={s.reminderTime}>
                                        {reminderOn ? `Every day at ${time}` : "Off"}
                                    </Text>
                                </View>
                            </Pressable>
                            <Switch
                                value={reminderOn}
                                onValueChange={toggleReminder}
                                accessibilityLabel="Remind me"
                                trackColor={{ false: colors.timelineInactive, true: colors.orange }}
                                thumbColor="#fff"
                                activeThumbColor="#fff" // web only
                                style={s.switch}
                            />
                        </View>

                        {children}
                    </ScrollView>

                    <BottomButton title={buttonText} onPress={save} disabled={!name.trim() || saving} />
                </View>

                {showPicker && (
                    <TimePicker time={time} onPick={setTime} onClose={() => setShowPicker(false)} />
                )}
            </Screen>
        </KeyboardAvoidingView>
    );
}

const s = StyleSheet.create({
    keyboard: {
        flex: 1,
        backgroundColor: colors.bg,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 10,
    },

    headerSpace: {
        width: 46,
    },

    title: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "700",
    },

    body: {
        flex: 1,
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 14,
        paddingBottom: 12,
    },

    nameCard: {
        height: 68,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        paddingLeft: 18,
    },

    input: {
        flex: 1,
        height: "100%",
        color: colors.text,
        fontSize: 19,
        fontWeight: "600",
        paddingHorizontal: 16,
        outlineStyle: "none", // web only
    },

    error: {
        color: colors.dangerText,
        fontSize: 13,
        fontWeight: "600",
        marginTop: 10,
    },

    label: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
        marginTop: 28,
        marginBottom: 13,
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
        height: 44,
        justifyContent: "center",
        paddingHorizontal: 16,
        borderRadius: 22,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    chipActive: {
        backgroundColor: colors.text,
        borderColor: colors.text,
    },

    chipText: {
        color: colors.text,
        fontSize: 14,
        fontWeight: "600",
    },

    chipTextActive: {
        color: colors.bg,
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: GAP,
        marginTop: 14,
    },

    icon: {
        height: 60,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 18,
        backgroundColor: colors.card,
    },

    iconSelected: {
        backgroundColor: colors.orangeSoft,
        borderWidth: 2,
        borderColor: colors.orange,
    },

    reminder: {
        height: 72,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
        paddingLeft: 18,
        paddingRight: 16,
        marginTop: 24,
    },

    reminderInfo: {
        flex: 1,
        height: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },

    // iOS puts a Switch at the top without this
    switch: {
        alignSelf: "center",
    },

    reminderTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
    },

    reminderTime: {
        color: colors.muted,
        fontSize: 13,
        marginTop: 2,
    },
});
