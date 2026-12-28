import { useEffect, useState } from "react";
import { View } from "react-native";
import Row from "./Row";
import TimePicker from "./TimePicker";
import Toggle from "./Toggle";
import { createStyles } from "../utils/createStyles";
import {
    DEFAULT_TIME, askForPermission, getDailyReminder, setDailyReminder, setDailyTime,
} from "../utils/notifications";

export default function ReminderCard() {
    const s = useStyles();
    const [on, setOn] = useState(false);
    const [time, setTime] = useState(DEFAULT_TIME);
    const [showPicker, setShowPicker] = useState(false);

    useEffect(() => {
        getDailyReminder().then((saved) => {
            setOn(saved.on);
            setTime(saved.time);
        });
    }, []);

    const toggle = async (value) => {
        setOn(value);
        if (value && !(await askForPermission())) {
            setOn(false);
            return;
        }
        await setDailyReminder(value);
    };

    const pickTime = (newTime) => {
        setTime(newTime);
        setDailyTime(newTime);
    };

    return (
        <View style={s.card}>
            <Row icon="bell-outline" title="Daily reminder">
                <Toggle value={on} onChange={toggle} label="Daily reminder" />
            </Row>
            <Row
                icon="weather-night"
                title="Time"
                value={time}
                line
                disabled={!on}
                onPress={() => setShowPicker(true)}
            />

            {showPicker && (
                <TimePicker time={time} onPick={pickTime} onClose={() => setShowPicker(false)} />
            )}
        </View>
    );
}

const useStyles = createStyles(({ colors, radius }) => ({
    card: {
        borderRadius: radius,
        backgroundColor: colors.card,
    },
}));
