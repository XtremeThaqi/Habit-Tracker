import {
    useState,
} from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    ScrollView,
    StyleSheet,
} from "react-native";
import { router } from "expo-router";
import Screen from "../src/components/Screen";
import { colors } from "../src/theme";
import { useHabits } from "../src/context/HabitContext";

const emojis = [
    // Health
    "💧", "🥗", "🍎", "🥑", "😴",
    "🏃", "🚴", "🏋️", "🧘",  "🧴",

    // Learning
    "📚", "✍️", "📝", "🎓", "💡", "🧠", "🖊️", "🔬",

    // Productivity
    "✅", "🎯", "📅", "⏰",
    "🚀", "💼", "📈", "🗂️",

    // Lifestyle
    "☀️", "🌙", "🌱", "🌿",
    "🪴", "🏡", "☕", "🎵",

    // Hobbies
    "🎸", "🎹", "🎨", "📷",
    "🎮", "⚽", "🏀", "🏊",

    // Mind
    "🙏", "❤️", "⭐",
    "🔥", "✨", "🌈",

    // Tech / General
    "💻", "📱", "🔧",
    "🛠️", "💰", "🧹",
];

export default function Create() {
    const [name, setName] = useState("");
    const [emoji, setEmoji] = useState("🌱");
    const { addHabit } = useHabits();

    const create = () => {
        if (!name.trim()) return;

        addHabit(
            name.trim(),
            emoji
        );

        router.replace("/(tabs)");
    };

    return (
        <Screen style={s.page}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.scroll}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
            >
                <View style={s.nav}>
                    <Pressable
                        onPress={() => router.back()}
                    >
                        <Text style={s.cancel}>
                            Cancel
                        </Text>
                    </Pressable>

                    <Text style={s.navTitle}>
                        New Habit
                    </Text>

                    <Pressable
                        onPress={create}
                    >
                        <Text
                            style={[
                                s.create,
                                !name.trim() && s.disabled,
                            ]}
                        >
                            Create
                        </Text>
                    </Pressable>
                </View>

                <Text style={s.preview}>
                    {emoji}
                </Text>

                <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Habit name"
                    placeholderTextColor={colors.muted}
                    autoFocus
                    style={s.input}
                />

                <Text style={s.label}>
                    CHOOSE AN ICON
                </Text>

                <View style={s.grid}>
                    {emojis.map((x) => (
                        <Pressable
                            key={x}
                            onPress={() => setEmoji(x)}
                            style={[
                                s.cell,
                                x === emoji && s.selected,
                            ]}
                        >
                            <Text style={s.e}>
                                {x}
                            </Text>
                        </Pressable>
                    ))}
                </View>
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

    cancel: {
        color: colors.muted,
        fontSize: 16,
    },

    navTitle: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "700",
    },

    create: {
        color: colors.accent,
        fontSize: 16,
        fontWeight: "700",
    },

    disabled: {
        opacity: 0.35,
    },

    preview: {
        fontSize: 78,
        textAlign: "center",
        marginTop: 52,
        marginBottom: 32,
    },

    input: {
        backgroundColor: colors.card,
        color: colors.text,
        borderRadius: 16,
        fontSize: 18,
        padding: 18,
    },

    label: {
        color: colors.muted,
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1,
        marginTop: 32,
        marginBottom: 14,
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 12,
    },

    cell: {
        width: 58,
        height: 58,
        borderRadius: 17,
        backgroundColor: colors.card,
        alignItems: "center",
        justifyContent: "center",
    },

    selected: {
        borderWidth: 2,
        borderColor: colors.accent,
        backgroundColor: "#102b47",
    },

    e: {
        fontSize: 28,
    },
});