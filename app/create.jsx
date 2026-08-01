import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native"; 
import { router } from "expo-router";
import { colors } from "../src/theme";
import { useHabits } from "../src/context/HabitContext";
import Screen from "../src/components/Screen";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { ICON_CATEGORIES, suggestIcon } from "../src/data/icons";

const ALL_ICONS = Object.values(ICON_CATEGORIES).flat();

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
                <View style={{ height: 80 }} />
            </ScrollView>
        </Screen>
    );
}

const s = StyleSheet.create({
    page: {
        paddingHorizontal: 20,
        paddingVertical: 3,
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

    gridWrapper: {
        height: 200,
        width: '100%',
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
});