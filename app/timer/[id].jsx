import { useEffect, useRef } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";
import HabitMissing from "../../src/components/HabitMissing";
import { useParts } from "../../src/components/parts";
import { useHabits } from "../../src/context/HabitContext";
import { useSecondsLeft, useTimers } from "../../src/context/TimerContext";
import { isCompletedOnDate, today } from "../../src/utils/dates";
import { getType } from "../../src/utils/goals";
import { goBack } from "../../src/utils/pages";

export default function TimerPage() {
    const { id } = useLocalSearchParams();
    const { habits } = useHabits();
    const { ready } = useTimers();
    const habit = habits.find((h) => h.id.toString() === id);

    if (!ready || !habit || getType(habit) !== "timer") return <HabitMissing />;
    return <Timer habit={habit} />;
}

// it runs while this page is open
function Timer({ habit }) {
    const { Focus } = useParts();
    const { getTimer, start, pause, finish } = useTimers();
    const timer = getTimer(habit);
    const isRunning = !!timer?.endsAt;
    const isOver = !!timer?.finishedAt || isCompletedOnDate(habit, today());

    const total = habit.target * 60;
    const seconds = useSecondsLeft(timer) ?? total;
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    const part = 1 - seconds / total;
    const fill = useSharedValue(part);
    const openedAt = useRef(performance.now());

    // the second tap of a fast double tap on Start would hit a button of this page
    const press = (action) => {
        if (performance.now() - openedAt.current > 600) action();
    };

    useKeepAwake(undefined, { suppressDeactivateWarnings: true });

    // starts by itself, and stops when the page closes
    useEffect(() => {
        if (!isOver || timer?.finishedAt) start(habit);
        return () => pause(habit.id);
    }, []);

    useEffect(() => {
        if (isOver) router.dismissTo("/(tabs)");
    }, [isOver]);

    // moves to where it is in one second. With Reduce Motion it goes there in one step
    useEffect(() => {
        const next = isRunning ? 1 - (seconds - 1) / total : part;
        fill.value = withTiming(Math.min(1, next), { duration: isRunning ? 1000 : 200, easing: Easing.linear });
    }, [seconds, isRunning]);

    return (
        <Focus
            habit={habit}
            time={time}
            part={part}
            fill={fill}
            isRunning={isRunning}
            onClose={goBack}
            onPause={() => press(() => (isRunning ? pause(habit.id) : start(habit)))}
            onFinish={() => press(() => finish(habit.id))}
        />
    );
}
