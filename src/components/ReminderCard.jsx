import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import Row from "./Row";
import TimePicker from "./TimePicker";
import Toggle from "./Toggle";
import { createStyles } from "../utils/createStyles";
import {
    DEFAULT_TIME, askForPermission, getDailyReminder, needsHomeScreen, setDailyReminder, setDailyTime,
} from "../utils/notifications";

export default function ReminderCard() {
    const s = useStyles();
    const [on, setOn] = useState(false);
    const [time, setTime] = useState(DEFAULT_TIME);
    const [showPicker, setShowPicker] = useState(false);
    const isSaving = useRef(false); // on the website the server has to answer first

    useEffect(() => {
        getDailyReminder().then((saved) => {
            setOn(saved.on);
            setTime(saved.time);
        });
    }, []);

    // false = the server didn't get it, only on the website
    const toggle = async (value) => {
        if (isSaving.current) return;
        isSaving.current = true;
        setOn(value);
        const allowed = !value || (await askForPermission());
        if (!allowed || (await setDailyReminder(value)) === false) setOn(!value);
        isSaving.current = false;
    };

    const pickTime = async (newTime) => {
        setTime(newTime);
        if ((await setDailyTime(newTime)) === false) setTime(time);
    };

    if (needsHomeScreen) {
        return (
            <View style={s.card}>
                <Row icon="bell-outline" title="Daily reminder" text="Add Habit to your Home Screen first." height={70} />
            </View>
        );
    }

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

const useStyles = createStyles(({ card }) => ({ card }));
