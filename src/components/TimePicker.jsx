import { useState } from "react";
import { Platform, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Sheet from "./Sheet";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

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

    return (
        <Sheet style={s.container} onClose={onClose}>
            {(close) => (
                <>
                    <View style={s.header}>
                        <Text style={s.cancel} onPress={close}>Cancel</Text>
                        <Text style={s.title}>Select Time</Text>
                        <Text style={s.done} onPress={() => { onPick(toTime(date)); close(); }}>Done</Text>
                    </View>
                    {Platform.OS === "web" ? (
                        <input
                            type="time"
                            aria-label="Time"
                            defaultValue={time}
                            onChange={({ target }) => target.value && setDate(toDate(target.value))}
                            style={s.input}
                        />
                    ) : (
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
                    )}
                </>
            )}
        </Sheet>
    );
}

const useStyles = createStyles(({ dark, colors, fonts, sizes, radius }) => ({
    container: {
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

    // web only
    input: {
        boxSizing: "border-box",
        width: "100%",
        height: 92,
        marginTop: 10,
        padding: 0,
        color: colors.text,
        colorScheme: dark ? "dark" : "light",
        backgroundColor: colors.bg,
        borderStyle: "solid",
        borderWidth: radius ? 0 : 1,
        borderColor: colors.line,
        borderRadius: radius,
        outlineStyle: "none",
        fontFamily: fonts.heading,
        fontSize: sizes.time,
        textAlign: "center",
    },
}));
