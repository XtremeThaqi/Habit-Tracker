import { createContext, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useAuth } from "./AuthContext";
import { useHabits } from "./HabitContext";
import { today } from "../utils/dates";
import { getType } from "../utils/goals";
import { cancelTimerNotification, scheduleTimerNotification } from "../utils/notifications";

const CLOSING = 500; // until the page of the timer is closed

const TimerContext = createContext();

// one timer for each habit, only one of them runs:
// { date, minutes, left, endsAt, finishedAt }, left is in ms and endsAt is null while it is paused.
// They are saved on the phone, so a timer is right also after the app was closed
export function TimerProvider({ children }) {
    const { user } = useAuth();
    const { habits, loading, loadError, completeTimer } = useHabits();
    const [timers, setTimers] = useState(null); // null until they are loaded
    const latest = useRef({}); // the state is too slow for the interval
    const key = `@habit_timers_${user?.id}`;
    const ready = !!timers && !loading;

    useEffect(() => {
        setTimers(null);
        latest.current = {};
        if (!user?.id) return;
        let isOld = false;
        AsyncStorage.getItem(key).then((saved) => {
            if (isOld) return;
            latest.current = JSON.parse(saved) || {};
            setTimers(latest.current);
        });
        return () => { isOld = true; };
    }, [user?.id]);

    // undefined deletes a timer
    const change = (changes) => {
        latest.current = { ...latest.current, ...changes };
        setTimers(latest.current);
        AsyncStorage.setItem(key, JSON.stringify(latest.current))
            .catch((error) => console.log("Timer error:", error.message));
    };

    const pause = (id) => {
        const timer = latest.current[id];
        if (!timer?.endsAt) return;
        const left = timer.endsAt - Date.now();
        if (left <= 0) return finish(Number(id)); // the phone was locked and it is over
        change({ [id]: { ...timer, left, endsAt: null } });
        cancelTimerNotification();
    };

    // starts a new one, or goes on where it was paused
    const start = (habit) => {
        const old = getTimer(habit);
        if (old?.finishedAt) return save(habit.id);
        if (old?.endsAt) return;

        Object.keys(latest.current).forEach(pause);
        const left = old?.left || habit.target * 60000;
        const endsAt = Date.now() + left;
        change({ [habit.id]: { date: today(), minutes: habit.target, left, endsAt } });
        scheduleTimerNotification(habit, endsAt);
    };

    // it stays on the phone until the server has it
    const save = async (id) => {
        if (!latest.current[id]) return;
        const { date, minutes, left, finishedAt } = latest.current[id];
        const seconds = Math.round(minutes * 60 - left / 1000);
        const saved = await completeTimer(id, date, seconds, finishedAt);
        if (saved) change({ [id]: undefined });
    };

    // at zero, or earlier with the button
    const finish = (id) => {
        const timer = latest.current[id];
        if (!timer || timer.finishedAt) return;
        const now = Date.now();
        const left = timer.endsAt ? Math.max(0, timer.endsAt - now) : timer.left;
        const finishedAt = Math.min(now, timer.endsAt || now);

        change({ [id]: { ...timer, left, endsAt: null, finishedAt } });
        cancelTimerNotification();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setTimeout(() => save(id), CLOSING); // so the animation in Habits can be seen
    };

    const remove = (id) => {
        if (latest.current[id].endsAt) cancelTimerNotification();
        change({ [id]: undefined });
    };

    const checkTimers = () => {
        Object.entries(latest.current).forEach(([id, timer]) => {
            if (!timer || timer.finishedAt) return;
            const habit = habits.find((habit) => habit.id === Number(id));
            if (!habit && loadError) return; // it can still be on the server
            if (!habit || getType(habit) !== "timer") remove(id);
            else if (timer.endsAt && timer.endsAt <= Date.now()) finish(habit.id);
            else if (!getTimer(habit)) remove(id); // from another day or with another goal
        });
    };

    // when the habits are there: what was over while the app was closed, or couldn't be saved
    useEffect(() => {
        if (!ready) return;
        Object.entries(latest.current).forEach(([id, timer]) => {
            if (timer?.finishedAt && habits.some((habit) => habit.id === Number(id))) save(Number(id));
        });
    }, [ready]);

    useEffect(() => {
        if (!ready) return;
        checkTimers();
        const isRunning = Object.values(timers).some((timer) => timer?.endsAt);
        if (!isRunning) return;
        const interval = setInterval(checkTimers, 250);
        return () => clearInterval(interval);
    }, [ready, loadError, habits, timers]);

    const getTimer = (habit) => {
        const timer = latest.current[habit.id];
        if (!timer || timer.minutes !== habit.target) return null;
        // the next day a paused one starts new
        return timer.endsAt || timer.finishedAt || timer.date === today() ? timer : null;
    };

    return (
        <TimerContext.Provider value={{ ready, getTimer, start, pause, finish }}>
            {children}
        </TimerContext.Provider>
    );
}

export const useTimers = () => useContext(TimerContext);

// counts with the time when it ends, so it is right after the phone was locked
export function useSecondsLeft(timer) {
    const [, setSeconds] = useState(0);
    const endsAt = timer?.endsAt;
    const getSeconds = () => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

    useEffect(() => {
        if (!endsAt) return;
        const interval = setInterval(() => setSeconds(getSeconds()), 200);
        return () => clearInterval(interval);
    }, [endsAt]);

    if (!timer) return null;
    return endsAt ? getSeconds() : Math.ceil(timer.left / 1000);
}

// of a timer that was started, or null
export function useMinutesLeft(habit) {
    const timer = useTimers().getTimer(habit);
    const seconds = useSecondsLeft(timer);
    if (!timer || timer.finishedAt || getType(habit) !== "timer") return null;
    return Math.max(1, Math.ceil(seconds / 60));
}
