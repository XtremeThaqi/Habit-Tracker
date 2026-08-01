import { View, Text, Pressable, StyleSheet, Platform, Modal, Alert } from "react-native"; // Added Alert
import { useState, useEffect } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import { colors } from "../../theme";

export default function HabitReminderRow({ habitId, reminderTime, onTimeChange, habitName, habitIcon, isCompletedToday }) {
    const [showPicker, setShowPicker] = useState(false);
    const [tempDate, setTempDate] = useState(new Date());

    useEffect(() => {
        const reschedule = async () => {
            if (reminderTime) {
                const scheduled = await Notifications.getAllScheduledNotificationsAsync();
                const exists = scheduled.some(n => n.identifier === `habit-${habitId}`);

                if (!exists) {
                    const [hours, minutes] = reminderTime.split(":").map(Number);
                    const date = new Date();
                    date.setHours(hours);
                    date.setMinutes(minutes);
                    await scheduleNotification(date, habitName, habitIcon);
                }
            }
        };
        reschedule();
    }, []);

    const parseTime = (timeString) => {
        if (!timeString) return new Date();
        const [hours, minutes] = timeString.split(":").map(Number);
        const date = new Date();
        date.setHours(hours);
        date.setMinutes(minutes);
        return date;
    };

    const currentTime = reminderTime ? parseTime(reminderTime) : new Date();

    const formatTime = (date) => {
        if (!date) return "No reminder set";
        const hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const ampm = hours >= 12 ? "PM" : "AM";
        const displayHours = hours % 12 || 12;
        return `${displayHours}:${minutes} ${ampm}`;
    };

    const handleTimeChange = async (event, selectedDate) => {
        if (Platform.OS === "android") {
            setShowPicker(false);
            if (selectedDate) {
                await scheduleNotification(selectedDate, habitName, habitIcon);
            }
        } else {
            if (selectedDate) {
                setTempDate(selectedDate);
            }
        }
    };

    const scheduleNotification = async (date, habitName, habitIcon) => {
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const timeString = `${hours}:${minutes}`;

        try {
            await Notifications.cancelScheduledNotificationAsync(`habit-${habitId}`);
        } catch (e) { }

        try {
            await Notifications.scheduleNotificationAsync({
                identifier: `habit-${habitId}`,
                content: {
                    title: `⏰ Log (${habitName || "your habit"})!`,
                    body: `Don't forget to log your habit today!`,
                    data: { habitId },
                },
                trigger: {
                    type: "calendar",
                    hour: parseInt(hours, 10),
                    minute: parseInt(minutes, 10),
                    repeats: true,
                },
            });
            console.log(`Scheduled daily reminder for ${timeString}`);
        } catch (error) {
            console.error("Failed to schedule notification:", error);
        }

        onTimeChange(timeString);
    };

    const onDoneIOS = async () => {
        setShowPicker(false);
        await scheduleNotification(tempDate, habitName, habitIcon);
    };

    const onCancelIOS = () => {
        setShowPicker(false);
        setTempDate(currentTime);
    };

    const handlePress = () => {
        if (isCompletedToday) {
            Alert.alert(
                "Already done today!",
                "You've already checked off this habit today. Do you still want to receive a reminder for it?",
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Yes, remind me",
                        onPress: () => {
                            setTempDate(currentTime);
                            setShowPicker(true);
                        }
                    }
                ]
            );
        } else {
            setTempDate(currentTime);
            setShowPicker(true);
        }
    };

    return (
        <>
            <Pressable style={s.row} onPress={handlePress}>
                <View style={s.iconBox}>
                    {habitIcon && habitIcon.length <= 2 ? (
                        <Text style={{ fontSize: 22, color: colors.text }}>
                            {habitIcon}
                        </Text>
                    ) : (
                        <MaterialCommunityIcons
                            name={habitIcon || "bell-outline"}
                            size={22}
                            color={colors.text}
                        />
                    )}
                </View>

                <View style={s.info}>
                    <Text style={s.title}>Daily reminder</Text>
                    <Text style={s.subtitle}>
                        {reminderTime ? `Get reminded at ${formatTime(currentTime)}` : "Tap to set a daily reminder"}
                    </Text>
                </View>

                <View style={s.timeBadge}>
                    <Text style={s.timeText}>
                        {reminderTime ? formatTime(currentTime) : "Off"}
                    </Text>
                </View>
            </Pressable>

            {Platform.OS === "android" && showPicker && (
                <DateTimePicker
                    value={currentTime}
                    mode="time"
                    display="default"
                    onChange={handleTimeChange}
                />
            )}

            {Platform.OS === "ios" && (
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={showPicker}
                    onRequestClose={onCancelIOS}
                >
                    <Pressable style={s.modalOverlay} onPress={onCancelIOS}>
                        <View style={s.pickerContainer}>
                            <View style={s.pickerHeader}>
                                <Text style={s.pickerCancel} onPress={onCancelIOS}>Cancel</Text>
                                <Text style={s.pickerTitle}>Select Time</Text>
                                <Text style={s.pickerDone} onPress={onDoneIOS}>Done</Text>
                            </View>
                            <DateTimePicker
                                value={tempDate || currentTime}
                                mode="time"
                                display="spinner"
                                onChange={handleTimeChange}
                                style={{ height: 140 }}
                                textColor={colors.text}
                            />
                        </View>
                    </Pressable>
                </Modal>
            )}
        </>
    );
}

const s = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },

    iconBox: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: colors.card2 || "#222",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    info: {
        flex: 1,
    },

    title: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
    },

    subtitle: {
        color: colors.muted,
        fontSize: 12,
        marginTop: 3,
    },

    timeBadge: {
        backgroundColor: colors.card2 || "#222",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 100,
    },

    timeText: {
        color: colors.text,
        fontSize: 13,
        fontWeight: "700",
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "flex-end",
    },

    pickerContainer: {
        backgroundColor: colors.card,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 16,
        paddingBottom: Platform.OS === "ios" ? 40 : 16,
        borderWidth: 1,
        borderColor: colors.border,
    },

    pickerHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },

    pickerCancel: {
        color: colors.text,
        fontSize: 16,
    },

    pickerTitle: {
        color: colors.muted,
        fontSize: 16,
        fontWeight: "600",
    },

    pickerDone: {
        color: colors.accent || "#007AFF",
        fontSize: 16,
        fontWeight: "700",
    },
});