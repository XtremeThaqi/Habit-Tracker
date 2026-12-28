import { useRef, useState } from "react";
import { Animated, Modal, Platform, Pressable, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

const START = 340; // under the screen, a bit more than the height of the white part

function toDate(time) {
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
}

function toTime(date) {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

// render it only while it is open. time is "HH:MM"
export default function TimePicker({ time, onPick, onClose }) {
    const { look } = useLook();
    const s = useStyles();
    const [date, setDate] = useState(toDate(time));
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(START)).current;

    const animate = (opacity, y, onEnd) => {
        Animated.parallel([
            Animated.timing(fade, { toValue: opacity, duration: 150, useNativeDriver: true }),
            Animated.timing(slide, { toValue: y, duration: 250, useNativeDriver: true }),
        ]).start(({ finished }) => finished && onEnd?.());
    };

    // the Modal itself doesn't move, so the dark part covers the whole page from the start
    const open = () => animate(1, 0);
    const close = () => animate(0, START, onClose);

    const save = () => {
        onPick(toTime(date));
        close();
    };

    if (Platform.OS === "android") {
        return (
            <DateTimePicker
                value={date}
                mode="time"
                is24Hour
                display="default"
                onValueChange={(event, newDate) => {
                    onClose();
                    onPick(toTime(newDate));
                }}
                onDismiss={onClose}
            />
        );
    }

    if (Platform.OS === "ios") {
        return (
            <Modal animationType="none" transparent visible onShow={open} onRequestClose={close}>
                <Animated.View style={[s.overlay, { opacity: fade }]}>
                    <Pressable style={s.touch} onPress={close} accessibilityRole="button" accessibilityLabel="Cancel" />
                </Animated.View>
                <Animated.View style={[s.container, { transform: [{ translateY: slide }] }]}>
                    <View style={s.header}>
                        <Text style={s.cancel} onPress={close}>Cancel</Text>
                        <Text style={s.title}>Select Time</Text>
                        <Text style={s.done} onPress={save}>Done</Text>
                    </View>
                    <DateTimePicker
                        value={date}
                        mode="time"
                        display="spinner"
                        locale="en_GB" // 24 hours
                        onValueChange={(event, newDate) => setDate(newDate)}
                        style={{ height: 140 }}
                        textColor={look.colors.text}
                        themeVariant={look.dark ? "dark" : "light"}
                    />
                </Animated.View>
            </Modal>
        );
    }

    return null;
}

const useStyles = createStyles(({ colors, fonts, radius }) => ({
    overlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.overlay,
    },

    touch: {
        flex: 1,
    },

    container: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.card,
        borderTopLeftRadius: radius,
        borderTopRightRadius: radius,
        padding: 20,
        paddingBottom: 40,
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },

    cancel: {
        color: colors.muted,
        fontFamily: fonts.medium,
        fontSize: 17,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 17,
    },

    done: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 17,
    },
}));
