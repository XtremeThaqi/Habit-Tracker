import { useState } from "react";
import { View, Text, Pressable, StyleSheet, Platform, Modal } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { colors } from "../theme";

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
    const [date, setDate] = useState(toDate(time));

    const pick = (newDate) => {
        onClose();
        onPick(toTime(newDate));
    };

    if (Platform.OS === "android") {
        return (
            <DateTimePicker
                value={date}
                mode="time"
                is24Hour
                display="default"
                onValueChange={(event, newDate) => pick(newDate)}
                onDismiss={onClose}
            />
        );
    }

    if (Platform.OS === "ios") {
        return (
            <Modal animationType="slide" transparent visible onRequestClose={onClose}>
                <Pressable style={s.overlay} onPress={onClose}>
                    <View style={s.container} onStartShouldSetResponder={() => true}>
                        <View style={s.header}>
                            <Text style={s.cancel} onPress={onClose}>Cancel</Text>
                            <Text style={s.title}>Select Time</Text>
                            <Text style={s.done} onPress={() => pick(date)}>Done</Text>
                        </View>
                        <DateTimePicker
                            value={date}
                            mode="time"
                            display="spinner"
                            locale="en_GB" // 24 hours
                            onValueChange={(event, newDate) => setDate(newDate)}
                            style={{ height: 140 }}
                            textColor={colors.text}
                        />
                    </View>
                </Pressable>
            </Modal>
        );
    }

    return null;
}

const s = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "flex-end",
    },

    container: {
        backgroundColor: colors.card,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 16,
        paddingBottom: 40,
        borderWidth: 1,
        borderColor: colors.border,
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },

    cancel: {
        color: colors.text,
        fontSize: 16,
    },

    title: {
        color: colors.muted,
        fontSize: 16,
        fontWeight: "600",
    },

    done: {
        color: colors.orange,
        fontSize: 16,
        fontWeight: "700",
    },
});
