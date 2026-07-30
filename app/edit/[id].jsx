import {
    useEffect,
    useState,
} from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
} from "react-native";

import {
    router,
    useLocalSearchParams,
} from "expo-router";


import {
    colors,
} from "../../src/theme";

import {
    useHabits,
} from "../../src/context/HabitContext";

import Screen from "../../src/components/Screen";


const emojis = [
    "💧",
    "🥗",
    "🍎",
    "😴",
    "🏃",
    "🏋️",
    "🧘",
    "📚",
    "🎯",
    "📅",
    "⏰",
    "🚀",
    "💼",
    "☀️",
    "🌙",
    "🌱",
    "☕",
    "🎮",
    "⚽",
    "🙏",
    "❤️",
    "⭐",
    "🔥",
    "💻",
];


export default function EditHabit() {

    const {
        id,
    } = useLocalSearchParams();


    const {
        habits,
        updateHabit,
    } = useHabits();


    const habit =
        habits.find(
            h =>
                h.id.toString() === id
        );



    const [
        name,
        setName,
    ] = useState("");


    const [
        emoji,
        setEmoji,
    ] = useState("🌱");



    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!habit) {
            return;
        }

        setName(habit.name);
        setEmoji(habit.emoji || "🌱");
    }, [habit]);

    const save = async () => {
        if (!name.trim()) {
            setError("Please enter a habit name.");
            return;
        }

        setSaving(true);
        setError("");

        const updated = await updateHabit(habit.id, {
            name: name.trim(),
            emoji,
        });

        setSaving(false);

        if (!updated) {
            setError("Unable to save changes. Please try again.");
            return;
        }

        router.back();
    };



    if (!habit) {
        return (
            <Screen>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator />
                </View>
            </Screen>
        );
    }



    return (

        <Screen>

            <View style={s.header}>

                <Pressable
                    onPress={() =>
                        router.back()
                    }
                >

                    <Text style={s.cancel}>
                        Cancel
                    </Text>

                </Pressable>


                <Text style={s.title}>
                    Edit Habit
                </Text>


                <Pressable
                    onPress={save}
                    disabled={saving}
                >
                    <Text style={[s.save, saving && s.disabled]}>
                        {saving ? "Saving..." : "Save"}
                    </Text>
                </Pressable>

            </View>



            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.content}
            >


                <View style={s.hero}>

                    <Text style={s.bigEmoji}>
                        {emoji}
                    </Text>


                </View>



                <View style={s.section}>
                    <Text style={s.label}>
                        NAME
                    </Text>
                    <TextInput
                        value={name}
                        onChangeText={(value) => {
                            setName(value);
                            if (error) setError("");
                        }}
                        style={s.input}
                        placeholder="Habit name"
                        placeholderTextColor={colors.muted}
                    />
                    {error ? <Text style={s.error}>{error}</Text> : null}
                </View>

                <View style={s.section}>


                    <Text style={s.label}>
                        ICON
                    </Text>



                    <View style={s.icons}>

                        {
                            emojis.map(
                                item => (

                                    <Pressable

                                        key={item}

                                        onPress={() =>
                                            setEmoji(item)
                                        }

                                        style={[
                                            s.icon,
                                            emoji === item &&
                                            s.activeIcon
                                        ]}

                                    >

                                        <Text style={s.iconText}>
                                            {item}
                                        </Text>

                                    </Pressable>

                                )
                            )
                        }

                    </View>


                </View>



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


    cancel: {
        color: colors.muted,
        fontSize: 16,
    },


    title: {
        color: colors.text,
        fontSize: 17,
        fontWeight: "700",
    },


    save: {
        color: colors.accent,
        fontSize: 16,
        fontWeight: "700",
    },


    content: {
        padding: 20,
        paddingBottom: 40,
    },


    hero: {
        alignItems: "center",
        marginVertical: 30,
    },


    bigEmoji: {
        fontSize: 90,
    },


    section: {
        marginBottom: 28,
    },


    label: {
        color: colors.muted,
        fontSize: 11,
        fontWeight: "800",
        marginBottom: 10,
        letterSpacing: 1,
    },


    input: {
        backgroundColor: colors.card,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
        color: colors.text,
        padding: 18,
        fontSize: 18,
    },

    error: {
        color: colors.danger,
        marginTop: 10,
        fontSize: 13,
        fontWeight: "700",
    },


    icons: {        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
    },


    icon: {
        width: 52,
        height: 52,
        borderRadius: 16,
        backgroundColor: colors.card,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: colors.border,
    },


    activeIcon: {
        borderColor: colors.accent,
        backgroundColor: "#071A30",
    },


    iconText: {
        fontSize: 26,
    },


});