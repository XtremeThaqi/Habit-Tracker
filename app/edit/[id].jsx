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
} from "react-native";

import {
    router,
    useLocalSearchParams,
} from "expo-router";

import DateTimePicker from "@react-native-community/datetimepicker";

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


const formatTime = (date) =>
    date.toTimeString().slice(0, 5);


const parseTime = (time) => {

    if (!time) {
        return null;
    }

    const date = new Date();

    const [
        h,
        m,
    ] = time.split(":");

    date.setHours(
        Number(h),
        Number(m),
        0,
        0
    );

    return date;
};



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



    const [
        startTime,
        setStartTime,
    ] = useState(null);


    const [
        endTime,
        setEndTime,
    ] = useState(null);



    const [
        showStart,
        setShowStart,
    ] = useState(false);


    const [
        showEnd,
        setShowEnd,
    ] = useState(false);



    useEffect(() => {

        if (!habit) {
            return;
        }


        setName(
            habit.name
        );


        setEmoji(
            habit.emoji || "🌱"
        );


        setStartTime(
            parseTime(
                habit.start_time
            )
        );


        setEndTime(
            parseTime(
                habit.end_time
            )
        );


    }, [
        habit
    ]);



    const save = async () => {

        if (!name.trim()) {
            return;
        }


        await updateHabit(
            habit.id,
            {
                name: name.trim(),

                emoji,

                start_time:
                    startTime
                        ? formatTime(startTime)
                        : null,

                end_time:
                    endTime
                        ? formatTime(endTime)
                        : null,
            }
        );


        router.back();

    };



    if (!habit) {
        return null;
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
                >

                    <Text style={s.save}>
                        Save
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

                        onChangeText={setName}

                        style={s.input}

                        placeholder="Habit name"

                        placeholderTextColor={
                            colors.muted
                        }

                    />


                </View>




                <View style={s.section}>


                    <Text style={s.label}>
                        SCHEDULE
                    </Text>



                    <Pressable
                        style={s.row}
                        onPress={() =>
                            setShowStart(true)
                        }
                    >

                        <Text style={s.rowTitle}>
                            Start time
                        </Text>


                        <Text style={s.value}>
                            {
                                startTime
                                    ? formatTime(startTime)
                                    : "--:--"
                            }
                        </Text>

                    </Pressable>



                    <Pressable
                        style={s.row}
                        onPress={() =>
                            setShowEnd(true)
                        }
                    >

                        <Text style={s.rowTitle}>
                            End time
                        </Text>


                        <Text style={s.value}>
                            {
                                endTime
                                    ? formatTime(endTime)
                                    : "--:--"
                            }
                        </Text>

                    </Pressable>


                </View>



                {
                    showStart &&
                    <DateTimePicker

                        value={
                            startTime ||
                            new Date()
                        }

                        mode="time"

                        onChange={
                            (e, date) => {

                                setShowStart(false);

                                if (date) {
                                    setStartTime(date);
                                }

                            }
                        }

                    />
                }



                {
                    showEnd &&
                    <DateTimePicker

                        value={
                            endTime ||
                            new Date()
                        }

                        mode="time"

                        onChange={
                            (e, date) => {

                                setShowEnd(false);

                                if (date) {
                                    setEndTime(date);
                                }

                            }
                        }

                    />
                }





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


    row: {
        height: 60,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 18,
        paddingHorizontal: 18,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
    },


    rowTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
    },


    value: {
        color: colors.muted,
        fontSize: 16,
    },


    icons: {
        flexDirection: "row",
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