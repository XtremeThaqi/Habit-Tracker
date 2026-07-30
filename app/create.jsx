import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { colors } from "../src/theme";
import { useHabits } from "../src/context/HabitContext";
import Screen from "../src/components/Screen";

const EMOJI_CATEGORIES = {
    Productivity: ["📚", "📝", "🗂️", "📅", "✅", "🎯", "💼", "📈", "💻", "📱", "🔧", "🛠️"],
    Creativity: ["🎨", "🎸", "🎹", "📷", "🎮", "🎵", "✨", "💡", "🖊️", "✍️", "🧠", "🔬"],
    Health: ["💧", "🥗", "🍎", "🥑", "☕", "🧴", "💊", "🩺", "😴", "🧘", "🏊", "🚴"],
    Fitness: ["🏃", "🏋️", "🏀", "⚽", "🏊", "🚴", "🏅", "🥇"],
    Learning: ["📚", "🎓", "💡", "📖", "🧠", "🔬", "📝", "✍️"],
    Lifestyle: ["🌱", "🪴", "🏡", "☀️", "🌙", "🌿", "✨", "❤️", "🙏", "⭐", "🔥", "🌈"],
};

export default function Create() {
    const [name, setName] = useState("");
    const [emoji, setEmoji] = useState("🌱");
    const [category, setCategory] = useState(Object.keys(EMOJI_CATEGORIES)[0]);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const { addHabit } = useHabits();

    const create = async () => {
        if (!name.trim()) {
            setError("Please enter a habit name.");
            return;
        }

        setSaving(true);
        setError("");

        const habit = await addHabit(name.trim(), emoji);
        setSaving(false);

        if (!habit) {
            setError("Unable to create habit. Please try again.");
            return;
        }

        router.replace("/(tabs)");
    };

    const emojis = EMOJI_CATEGORIES[category] || [];

    return (
        <Screen style={s.page}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.scroll}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
            >
                <View style={s.nav}>
                    <Pressable onPress={() => router.back()}>
                        <Text style={s.cancel}>Cancel</Text>
                    </Pressable>

                    <Text style={s.navTitle}>New Habit</Text>

                    <Pressable onPress={create} disabled={saving}>
                            {saving ? (
                                <ActivityIndicator color={colors.accent} style={s.loading} />
                            ) : (
                                <Text style={[s.create, (!name.trim() || saving) && s.disabled]}>Create</Text>
                            )}
                        </Pressable>
                </View>

                <Text style={s.preview}>{emoji}</Text>

                <TextInput
                    value={name}
                    onChangeText={(value) => {
                        setName(value);
                        if (error) setError("");
                    }}
                    placeholder="Habit name"
                    placeholderTextColor={colors.muted}
                    autoFocus
                    style={s.input}
                />

                {error ? <Text style={s.error}>{error}</Text> : null}

                <Text style={s.label}>CHOOSE CATEGORY</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                    {Object.keys(EMOJI_CATEGORIES).map((k) => (
                        <Pressable
                            key={k}
                            onPress={() => setCategory(k)}
                            style={[s.categoryButton, category === k && s.categoryActive]}
                        >
                            <Text style={[s.categoryText, category === k && s.categoryTextActive]}>{k}</Text>
                        </Pressable>
                    ))}
                </ScrollView>

                <Text style={s.label}>CHOOSE AN ICON</Text>

                <View style={s.grid}>
                    {emojis.map((x) => (
                        <Pressable
                            key={x}
                            onPress={() => setEmoji(x)}
                            style={[s.cell, x === emoji && s.selected]}
                        >
                            <Text style={s.e}>{x}</Text>
                        </Pressable>
                    ))}
                </View>

                <View style={{ height: 80 }} />
            </ScrollView>
        </Screen>
    );
}

const s = StyleSheet.create({
    page: { padding: 20 },
    scroll: { paddingBottom: 40 },
    nav: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    cancel: { color: colors.muted, fontSize: 16 },
    navTitle: { color: colors.text, fontSize: 17, fontWeight: "700" },
    create: { color: colors.accent, fontSize: 16, fontWeight: "700" },
    disabled: { opacity: 0.35 },
    preview: { fontSize: 78, textAlign: "center", marginTop: 52, marginBottom: 32 },
    input: { backgroundColor: colors.card, color: colors.text, borderRadius: 16, fontSize: 18, padding: 18 },
    label: { color: colors.muted, fontSize: 11, fontWeight: "800", letterSpacing: 1, marginTop: 32, marginBottom: 14 },
    grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 },
    cell: { width: 80, height: 80, borderRadius: 16, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", margin: 6 },
    selected: { borderWidth: 2, borderColor: colors.accent, backgroundColor: "#102b47" },
    e: { fontSize: 32 },
    categoryButton: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: colors.card, marginRight: 8 },
    categoryActive: { backgroundColor: colors.accent },
    categoryText: { color: colors.text, fontWeight: "700" },
    categoryTextActive: { color: '#000' },
    error: { color: colors.danger, marginTop: 12, marginBottom: -4, fontSize: 13, fontWeight: '600' },
    loading: { paddingVertical: 2 },
});