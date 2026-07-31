import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { router } from "expo-router";
import { colors } from "../src/theme";
import { useHabits } from "../src/context/HabitContext";
import Screen from "../src/components/Screen";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

const ICON_CATEGORIES = {
    Productivity: [
        { name: "calendar-blank-outline" },
        { name: "checkbox-marked-circle-outline" },
        { name: "clipboard-list-outline" },
        { name: "note-edit-outline" },
        { name: "folder-open-outline" },
        { name: "briefcase-outline" },
        { name: "chart-bar" },
        { name: "laptop" },
        { name: "cellphone" },
        { name: "clock-outline" },
        { name: "bullseye" },
        { name: "book-open-page-variant-outline" },
        { name: "cash" },
    ],
    Creativity: [
        { name: "palette" },
        { name: "camera-outline" },
        { name: "music-note" },
        { name: "gamepad-variant-outline" },
        { name: "star-four-points-outline" },
        { name: "lightbulb-on-outline" },
        { name: "microphone-outline" },
        { name: "headphones" },
        { name: "brush" },
        { name: "pencil" },
        { name: "theater" },
        { name: "filmstrip" },
    ],
    Health: [
        { name: "water-outline" },
        { name: "apple" },
        { name: "sleep" },
        { name: "shower" },
        { name: "toothbrush" },
        { name: "bed-outline" },
        { name: "yoga" },
        { name: "run" },
        { name: "swim" },
        { name: "heart" },
        { name: "pill" },
        { name: "stethoscope" },
        { name: "coffee-outline" },
        { name: "leaf" },
    ],
    Fitness: [
        { name: "weight-lifter" },
        { name: "basketball" },
        { name: "soccer" },
        { name: "bike" },
        { name: "medal" },
        { name: "hiking" },
        { name: "ski" },
        { name: "trophy" },
        { name: "skateboard" },
        { name: "bow-arrow" },
        { name: "yoga" },
        { name: "run" },
    ],
    Learning: [
        { name: "school" },
        { name: "brain" },
        { name: "book-open-page-variant-outline" },
        { name: "microscope" },
        { name: "abacus" },
        { name: "information-outline" },
        { name: "help-circle-outline" },
        { name: "thought-bubble" },
        { name: "message-text-outline" },
        { name: "account-voice" },
    ],
    Lifestyle: [
        { name: "sprout" },
        { name: "home-outline" },
        { name: "weather-sunny" },
        { name: "heart" },
        { name: "star" },
        { name: "hands-pray" },
        { name: "fire" },
        { name: "flower-tulip" },
        { name: "pine-tree" },
        { name: "compass-outline" },
        { name: "bed-outline" },
        { name: "leaf" },
        { name: "account-group" },
        { name: "dog-side" },
        { name: "cellphone-off" },
    ],
};

const KEYWORD_ICONS = [
    { words: ["bed", "make bed", "make the bed"], icon: "bed-outline" },
    { words: ["sleep", "nap", "rest", "bedtime"], icon: "sleep" },
    { words: ["water", "drink", "hydrate", "hydration"], icon: "water-outline" },
    { words: ["run", "running", "jog", "jogging"], icon: "run" },
    { words: ["gym", "workout", "lift", "weights", "strength"], icon: "weight-lifter" },
    { words: ["walk", "walking", "steps"], icon: "run" },
    { words: ["bike", "cycling", "cycle"], icon: "bike" },
    { words: ["swim", "swimming"], icon: "swim" },
    { words: ["yoga", "meditate", "meditation", "mindful"], icon: "yoga" },
    { words: ["read", "reading", "book", "books"], icon: "book-open-page-variant-outline" },
    { words: ["write", "writing", "journal", "diary"], icon: "note-edit-outline" },
    { words: ["study", "learn", "learning", "school"], icon: "school" },
    { words: ["code", "coding", "program", "dev"], icon: "laptop" },
    { words: ["music", "practice", "guitar", "piano", "instrument"], icon: "music-note" },
    { words: ["draw", "drawing", "paint", "art", "sketch"], icon: "palette" },
    { words: ["photo", "photography", "camera"], icon: "camera-outline" },
    { words: ["eat", "healthy", "diet", "nutrition"], icon: "apple" },
    { words: ["coffee", "tea", "caffeine"], icon: "coffee-outline" },
    { words: ["clean", "cleaning", "tidy", "organize", "declutter"], icon: "folder-open" },
    { words: ["shower", "bath", "hygiene"], icon: "shower" },
    { words: ["brush", "teeth", "dental"], icon: "toothbrush" },
    { words: ["medicine", "pill", "vitamin", "supplement"], icon: "pill" },
    { words: ["money", "save", "budget", "finance", "invest"], icon: "cash" },
    { words: ["call", "phone", "message", "text"], icon: "cellphone" },
    { words: ["family", "friend", "social", "meet"], icon: "account-group" },
    { words: ["pray", "prayer", "gratitude", "thankful"], icon: "hands-pray" },
    { words: ["plant", "garden", "water plants"], icon: "sprout" },
    { words: ["pet", "dog", "cat", "walk dog", "walk the dog"], icon: "dog-side" },
    { words: ["stretch", "mobility"], icon: "yoga" },
    { words: ["pushup", "push-up", "plank", "core"], icon: "arm-flex" },
    { words: ["focus", "deep work", "pomodoro"], icon: "bullseye" },
    { words: ["plan", "schedule", "calendar"], icon: "calendar" },
    { words: ["review", "reflect"], icon: "note-edit-outline" },
    { words: ["no phone", "digital detox", "screen"], icon: "cellphone-off" },
    { words: ["sunrise", "morning", "wake"], icon: "weather-sunny" },
    { words: ["night", "evening", "wind down"], icon: "weather-night" },
];

const ALL_ICONS = Object.values(ICON_CATEGORIES).flat();

function suggestIcon(text) {
    const lower = text.toLowerCase().trim();
    if (!lower) return null;
    let best = null;
    let bestLen = 0;
    for (const entry of KEYWORD_ICONS) {
        for (const word of entry.words) {
            if (lower.includes(word) && word.length > bestLen) {
                best = entry.icon;
                bestLen = word.length;
            }
        }
    }
    return best;
}

export default function Create() {
    const [name, setName] = useState("");
    const [icon, setIcon] = useState(ALL_ICONS[0].name);
    const [category, setCategory] = useState(Object.keys(ICON_CATEGORIES)[0]);
    const [error, setError] = useState("");

    const { addHabit } = useHabits();

    const create = async () => {
        if (!name.trim()) {
            setError("Please enter a habit name.");
            return;
        }
        setError("");
        const habit = await addHabit(name.trim(), icon);
        if (!habit) {
            setError("Unable to create habit. Please try again.");
            return;
        }
        router.replace("/(tabs)");
    };

    const onNameChange = (value) => {
        setName(value);
        if (error) setError("");
        const suggested = suggestIcon(value);
        if (suggested) setIcon(suggested);
    };

    const icons = ICON_CATEGORIES[category] || [];

    return (
        <Screen style={s.page}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.scroll}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
            >
                <View style={s.nav}>
                    <Pressable onPress={() => router.back()} style={s.backButton}>
                        <Ionicons name="chevron-back" size={28} color={colors.text} />
                    </Pressable>
                    <Text style={s.navTitle}>New Habit</Text>
                    <Pressable onPress={create}>
                        <Text style={[s.create, (!name.trim()) && s.disabled]}>
                            Create
                        </Text>
                    </Pressable>
                </View>

                <View style={s.previewWrapper}>
                    <MaterialCommunityIcons name={icon} size={80} color={colors.text} />
                </View>

                <TextInput
                    value={name}
                    onChangeText={onNameChange}
                    placeholder="Habit name"
                    placeholderTextColor={colors.muted}
                    autoFocus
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

                <View
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={s.gridWrapper}
                >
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

                <View style={{ height: 80 }} />
            </ScrollView>
        </Screen>
    );
}

const s = StyleSheet.create({
    page: {
        padding: 20,
    },

    scroll: {
        paddingBottom: 40,
    },

    nav: {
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

    navTitle: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "700",
        marginLeft: 30,
    },

    create: {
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

    disabled: {
        opacity: 0.35,
    },

    previewWrapper: {
        alignItems: "center",
        marginTop: 40,
        marginBottom: 42,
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

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        maxWidth: 360,
        gap: 10,
        paddingBottom: 20,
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
});