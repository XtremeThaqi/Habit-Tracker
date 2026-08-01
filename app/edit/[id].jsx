import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";
import Screen from "../../src/components/Screen";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { ICON_CATEGORIES, suggestIcon } from "../../src/data/icons";

// --- NEW IMPORT FOR NOTIFICATIONS ---
import HabitReminderRow from "../../src/components/reminders/HabitReminderRow";
import { today } from "../../src/utils/date";
// -------------------------------------

const ALL_ICONS = Object.values(ICON_CATEGORIES).flat();

export default function EditHabit() {
    const { id } = useLocalSearchParams();
    const { habits, updateHabit, deleteHabit } = useHabits();
    const habit = habits.find((h) => h.id.toString() === id);

    const [name, setName] = useState("");
    const [icon, setIcon] = useState(ALL_ICONS[0].name);
    const [category, setCategory] = useState(Object.keys(ICON_CATEGORIES)[0]);
    const [error, setError] = useState("");

    // --- NEW STATE FOR REMINDER ---
    const [reminderTime, setReminderTime] = useState(null);
    // ------------------------------

    useEffect(() => {
        if (!habit) return;
        setName(habit.name);
        setIcon(habit.emoji || ALL_ICONS[0].name);
        setReminderTime(habit.reminderTime || null); // Load saved time
    }, [habit]);

    const onNameChange = (value) => {
        setName(value);
        if (error) setError("");
        const suggested = suggestIcon(value);
        if (suggested) setIcon(suggested);
    };

    const save = async () => {
        if (!name.trim()) {
            setError("Please enter a habit name.");
            return;
        }
        setError("");
        const updated = await updateHabit(habit.id, {
            name: name.trim(),
            emoji: icon,
            reminderTime: reminderTime, // <--- Include the time in the update
        });
        if (!updated) {
            setError("Unable to save changes. Please try again.");
            return;
        }
        router.back();
    };

    const remove = () => {
        Alert.alert(
            "Delete Habit",
            "This action will permanently delete this habit and all its history. This cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        deleteHabit(habit.id);
                        router.replace("/(tabs)");
                    }
                },
            ]
        );
    };

    const icons = ICON_CATEGORIES[category] || [];

    if (!habit) {
        return (
            <Screen>
                <View style={s.loadingWrap}>
                    <Text style={{ color: colors.text }}>Loading...</Text>
                </View>
            </Screen>
        );
    }

    return (
        <Screen>
            <View style={s.header}>
                <Pressable
                    onPress={() => router.replace(`/(tabs)`)}
                    style={s.backButton}
                >
                    <Ionicons name="close" size={28} color={colors.text} />
                </Pressable>
                <Text style={s.title}>Edit Habit</Text>
                <Pressable onPress={save}>
                    <Text style={s.save}>Save</Text>
                </Pressable>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.content}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
            >
                <View style={s.previewWrapper}>
                    <MaterialCommunityIcons name={icon} size={80} color={colors.text} />
                </View>

                <TextInput
                    value={name}
                    onChangeText={onNameChange}
                    placeholder="Habit name"
                    placeholderTextColor={colors.muted}
                    style={s.input}
                />
                {error ? <Text style={s.error}>{error}</Text> : null}

                <Text style={s.label}>CHOOSE AN ICON</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filters}>
                    {Object.keys(ICON_CATEGORIES).map((k) => (
                        <Pressable
                            key={k}
                            onPress={() => setCategory(k)}
                            style={[s.categoryButton, category === k && s.categoryActive]}
                        >
                            <Text style={[s.categoryText, category === k && s.categoryTextActive]}>{k}</Text>
                        </Pressable>
                    ))}
                </ScrollView>

                <View style={s.gridWrapper}>
                    <View style={s.grid}>
                        {icons.map((item, index) => {
                            const isSelected = icon === item.name;
                            return (
                                <Pressable
                                    key={index}
                                    onPress={() => setIcon(item.name)}
                                    style={[s.cell, isSelected && s.selected]}
                                >
                                    <MaterialCommunityIcons
                                        name={item.name}
                                        size={34}
                                        color={colors.text}
                                    />
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <View style={s.sectionSpacer}>
                    <View style={s.sectionSpacer}>
                        <HabitReminderRow
                            habitId={habit.id}
                            habitName={habit.name}
                            habitIcon={habit.emoji}
                            reminderTime={reminderTime}
                            onTimeChange={setReminderTime}
                            isCompletedToday={habit.completions?.some(
                                c => c.date.startsWith(today()) && c.completed
                            )}
                        />
                    </View>
                </View>

                <Pressable onPress={remove} style={s.deleteBtn}>
                    <Text style={s.deleteText}>Delete Habit</Text>
                </Pressable>

                <View style={{ height: 80 }} />
            </ScrollView>
        </Screen>
    );
}

const s = StyleSheet.create({
    header: {
        height: 60,
        paddingHorizontal: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    backButton: {
        width: 46,
        height: 46,
        borderRadius: 100,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    title: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "700",
        marginLeft: 30,
    },

    save: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 26,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    loadingWrap: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    content: {
        padding: 20,
        paddingBottom: 40,
    },

    previewWrapper: {
        alignItems: "center",
        marginTop: 10,
        marginBottom: 32,
    },

    input: {
        backgroundColor: colors.card,
        color: colors.text,
        borderRadius: 20,
        fontSize: 18,
        paddingHorizontal: 20,
        paddingVertical: 18,
        borderWidth: 1,
        borderColor: colors.border,
    },

    error: {
        color: colors.danger,
        marginTop: 10,
        marginBottom: -4,
        fontSize: 13,
        fontWeight: "600",
    },

    label: {
        color: colors.muted,
        fontSize: 12,
        fontWeight: "800",
        letterSpacing: 1,
        marginTop: 32,
        marginBottom: 14,
    },

    filters: {
        marginBottom: 16,
    },

    gridWrapper: {
        height: 200,
        maxWidth: 360
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        height: 200,
        gap: 10,
    },

    cell: {
        width: 62,
        height: 60,
        borderRadius: 20,
        backgroundColor: colors.card,
        alignItems: "center",
        justifyContent: "center",
    },

    selected: {
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
    },

    categoryButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: colors.card,
        marginRight: 10,
        borderWidth: 1,
        borderColor: colors.border,
    },

    categoryActive: {
        backgroundColor: colors.borderSoft,
    },

    categoryText: {
        color: colors.text,
        fontWeight: "700",
    },

    categoryTextActive: {
        color: colors.text,
    },

    sectionSpacer: {
        marginTop: 24,
        marginBottom: 12,
    },

    deleteBtn: {
        alignItems: "center",
        paddingVertical: 16,
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
    },

    deleteText: {
        color: colors.danger,
        fontSize: 18,
        fontWeight: "600",
    },
});
// hi.