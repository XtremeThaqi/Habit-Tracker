import { useRef, useState } from "react";
import { Keyboard, View, Pressable, ScrollView, KeyboardAvoidingView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Screen from "./Screen";
import BottomButton from "./BottomButton";
import DayPicker from "./DayPicker";
import { CountCard, MinutesCard } from "./GoalCard";
import IconPicker from "./IconPicker";
import TimePicker from "./TimePicker";
import TypePicker from "./TypePicker";
import Row from "./Row";
import Toggle from "./Toggle";
import Heading from "./Heading";
import Text from "./Text";
import TextField from "./TextField";
import { useParts } from "./parts";
import { ICON_CATEGORIES, suggestIcon } from "../data/icons";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { everyDay, getDays, getDaysText } from "../utils/dates";
import { getType, units } from "../utils/goals";
import { DEFAULT_TIME, askForPermission, canRemind } from "../utils/notifications";
import { goBack } from "../utils/pages";

const FIRST_ICON = Object.values(ICON_CATEGORIES)[0][0].name;

// used by New habit and Edit habit. onSave returns false when saving fails
export default function HabitForm({ title, command, buttonText, errorText, habit, onSave, children }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { PageTop } = useParts();
    const [name, setName] = useState(habit?.name || "");
    const [icon, setIcon] = useState(habit?.emoji || FIRST_ICON);
    const [iconPicked, setIconPicked] = useState(!!habit);
    const [showIcons, setShowIcons] = useState(false);
    const oldType = habit ? getType(habit) : "check";
    const [type, setType] = useState(oldType);
    const [count, setCount] = useState(oldType === "metric" ? habit.target : 8);
    const [unit, setUnit] = useState((oldType === "metric" && habit.unit) || units[0]);
    const [minutes, setMinutes] = useState(oldType === "timer" ? habit.target : 25);
    const [days, setDays] = useState(habit ? getDays(habit) : everyDay);
    const [reminderOn, setReminderOn] = useState(!!habit?.reminder_time);
    const [time, setTime] = useState(habit?.reminder_time || DEFAULT_TIME);
    const [showPicker, setShowPicker] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const isSaving = useRef(false); // the state is too slow for a fast double press
    const scroll = useRef(null);
    const goalY = useRef(0);
    const openFields = useRef(0); // the number of the goal or an own word for the unit

    // when the keyboard is there the page is smaller, so the field of the goal moves up
    const showField = () => {
        if (openFields.current > 0) scroll.current?.scrollTo({ y: goalY.current });
    };

    // by is 1 when a field of the goal opens, and -1 when it closes
    const changeFields = (by) => {
        openFields.current += by;
        if (Keyboard.isVisible()) showField(); // it was already open for the name
    };

    const changeName = (value) => {
        setName(value);
        setError("");
        if (iconPicked) return;
        const suggested = suggestIcon(value);
        if (suggested) setIcon(suggested);
    };

    const openIcons = () => {
        Keyboard.dismiss();
        setShowIcons(true);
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
            type,
            ...(type === "metric" && { target: count, unit: unit.trim() || units[0] }),
            ...(type === "timer" && { target: minutes }),
            days,
        });
        if (saved) return;
        isSaving.current = false;
        setSaving(false);
        setError(errorText);
    };

    return (
        <KeyboardAvoidingView behavior="padding" style={s.keyboard}>
            <Screen top={<PageTop title={title} command={command} onClose={goBack} />}>
                <ScrollView
                    ref={scroll}
                    onLayout={showField}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={s.content}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                >
                    <View style={s.nameCard}>
                        <Pressable style={s.icon} onPress={openIcons} accessibilityRole="button" accessibilityLabel="Change icon">
                            <MaterialCommunityIcons name={icon} size={27} color={colors.accent} />
                            <MaterialCommunityIcons name="chevron-down" size={16} color={colors.muted} />
                        </Pressable>
                        <TextField
                            value={name}
                            onChangeText={changeName}
                            placeholder="Habit name"
                            maxLength={60}
                            autoFocus={!habit}
                            style={s.input}
                        />
                    </View>
                    {error ? <Text style={s.error}>{error}</Text> : null}

                    <Heading>Type</Heading>
                    <TypePicker type={type} onPick={setType} />
                    <View onLayout={(event) => { goalY.current = event.nativeEvent.layout.y; }}>
                        {type === "metric" && (
                            <CountCard
                                value={count}
                                onChange={setCount}
                                unit={unit}
                                onUnit={setUnit}
                                onType={changeFields}
                            />
                        )}
                        {type === "timer" && <MinutesCard value={minutes} onChange={setMinutes} onType={changeFields} />}
                    </View>

                    <View style={s.daysTop}>
                        <Heading>Days</Heading>
                        <Text style={s.daysText}>{getDaysText(days)}</Text>
                    </View>
                    <DayPicker days={days} onChange={setDays} />

                    {canRemind && (
                        <View style={s.reminder}>
                            <Row
                                icon="bell-outline"
                                title="Remind me"
                                text={reminderOn ? `${getDaysText(days)} at ${time}` : "Off"}
                                height={70}
                                onPress={reminderOn ? () => setShowPicker(true) : null}
                            >
                                <Toggle value={reminderOn} onChange={toggleReminder} label="Remind me" />
                            </Row>
                        </View>
                    )}

                    {children}
                </ScrollView>

                <BottomButton title={buttonText} onPress={save} disabled={!name.trim()} loading={saving} style={s.button} />

                {showIcons && <IconPicker icon={icon} onPick={pickIcon} onClose={() => setShowIcons(false)} />}

                {showPicker && (
                    <TimePicker time={time} onPick={setTime} onClose={() => setShowPicker(false)} />
                )}
            </Screen>
        </KeyboardAvoidingView>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, radius, card, field, formTop }) => ({
    keyboard: {
        flex: 1,
        backgroundColor: colors.sheet,
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: formTop,
        paddingBottom: 12,
    },

    nameCard: {
        height: 66,
        flexDirection: "row",
        alignItems: "center",
        paddingLeft: 8,
        ...card,
        ...field,
    },

    icon: {
        width: 62,
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        borderRadius: Math.min(radius, 14),
        backgroundColor: colors.iconBox,
    },

    input: {
        flex: 1,
        minWidth: 0, // web only
        height: "100%",
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.input,
        paddingHorizontal: 12,
        outlineStyle: "none", // web only
    },

    error: {
        color: colors.danger,
        fontFamily: fonts.semibold,
        fontSize: 14,
        marginTop: 10,
    },

    daysTop: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
    },

    daysText: {
        color: colors.hint,
        fontFamily: fonts.regular,
        fontSize: 14,
    },

    reminder: {
        ...card,
        marginTop: 22,
    },

    button: {
        height: 58,
    },
}));
