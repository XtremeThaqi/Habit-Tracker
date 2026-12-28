import { useEffect, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useParts } from "./parts";
import { useHabits } from "../context/HabitContext";
import { getBestStreak, inDays, isPlanned } from "../utils/dates";

const MAX_NAME = 60; // two lines

// the full screen moment after the last habit of today. point = where the finger was.
// date = the day that is finished, it can stay open over midnight
export default function DayDone({ date, point, onClose }) {
    const { DayDone: Picture } = useParts();
    const { habits: all } = useHabits();
    // they stay like this, also when the app loads the habits again
    const [habits] = useState(() => all.filter((habit) => isPlanned(habit, date)));
    const calm = useReducedMotion();
    const [ended, setEnded] = useState(calm);
    const opacity = useSharedValue(calm ? 0 : 1);
    const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

    useEffect(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        opacity.value = withTiming(1, { duration: 400, reduceMotion: ReduceMotion.Never });
    }, []);

    const longest = habits.reduce((best, habit) => (habit.streak > best.streak ? habit : best));
    const isRecord = longest.streak >= Math.max(...habits.map(getBestStreak));
    const name = longest.name.length > MAX_NAME ? `${longest.name.slice(0, MAX_NAME - 3)}...` : longest.name;

    const skip = () => setEnded(true);

    return (
        <Animated.View style={[StyleSheet.absoluteFill, fadeStyle]} accessibilityViewIsModal>
            <Pressable style={{ flex: 1 }} onPress={skip} accessible={false}>
                <Picture
                    habits={habits}
                    streak={longest.streak}
                    text={`${name} is now at ${inDays(longest.streak)}${isRecord ? ", your longest streak ever" : ""}.`}
                    point={point}
                    ended={ended}
                    onEnd={skip}
                    onClose={ended ? onClose : skip}
                />
            </Pressable>
        </Animated.View>
    );
}
