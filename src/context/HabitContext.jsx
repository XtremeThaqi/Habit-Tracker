import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import * as Haptics from "expo-haptics";
import api from "../api/api";
import { useAuth } from "./AuthContext";
import { today, formatDate, getCurrentStreak, getLastDays, isCompletedOnDate, milestones } from "../utils/dates";
import { awards } from "../data/awards";
import { syncReminders } from "../utils/notifications";

const HabitContext = createContext();

const showSaveError = () => Alert.alert("Couldn't save. Check your connection.");

export const HabitProvider = ({ children }) => {
    const { user, token, loading: authLoading, loadProfile } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [achievementPopup, setAchievementPopup] = useState(null);
    const [lastCheck, setLastCheck] = useState(null); // the last tap on a check, { id, done }

    const calculateLocalStats = ({ completions, created_at }) => {
        const dates = new Set(
            (completions || []).filter(c => c.completed).map(c => c.date.slice(0, 10))
        );
        // a new habit only counts the days since it was created
        const created = formatDate(created_at);
        const days = getLastDays(30).filter(day => day >= created);
        const doneInPeriod = days.filter(day => dates.has(day)).length;

        return {
            total: dates.size,
            streak: getCurrentStreak({ completions }),
            completion_percentage: Math.round((doneInPeriod / Math.max(1, days.length)) * 100),
        };
    };

    const withStats = (habit) => ({ ...habit, ...calculateLocalStats(habit) });

    const fetchHabits = async () => {
        // the profile is missing if the app was opened offline
        if (!user) loadProfile();
        try {
            const response = await api.get("/habits");
            setHabits((response.data.data || []).map(withStats));
            setLoadError(false);
        } catch (error) {
            console.log("Fetch habits error:", error.response?.data || error.message);
            setLoadError(true);
        } finally {
            setLoading(false);
        }
    };

    const retryLoading = () => {
        setLoading(true);
        fetchHabits();
    };

    useEffect(() => {
        if (authLoading) return;
        if (!token) {
            setHabits([]);
            setLastCheck(null);
            setLoadError(false);
            setLoading(false);
            return;
        }
        setLoading(true);
        fetchHabits();
    }, [authLoading, token]);

    // runs after loading and when a habit is added, deleted, renamed or gets a new time,
    // but not on a check-off
    const remindersReady = token && !loading && !loadError;
    const reminderKey = habits.map(h => `${h.id} ${h.name} ${h.reminder_time}`).join("\n");

    useEffect(() => {
        if (remindersReady) syncReminders(habits);
    }, [remindersReady, reminderKey]);

    const addHabit = async (values) => {
        try {
            const response = await api.post("/habits", values);
            const newHabit = withStats(response.data.data);
            setHabits(prev => [newHabit, ...prev]);
            return newHabit;
        } catch (error) {
            console.log("Add habit error:", error.response?.data || error.message);
            return null;
        }
    };

    const updateHabit = async (id, updates) => {
        try {
            const response = await api.patch(`/habits/${id}`, updates);
            const updatedHabit = response.data.data;
            setHabits(prev => prev.map(habit => (habit.id === id ? withStats({ ...habit, ...updatedHabit }) : habit)));
            return updatedHabit;
        } catch (error) {
            console.log("Update habit error:", error.response?.data || error.message);
            return null;
        }
    };

    const toggleDay = (id, date, created_at = new Date().toISOString()) => {
        setHabits(prev =>
            prev.map(habit => {
                if (habit.id !== id) return habit;
                const completions = isCompletedOnDate(habit, date)
                    ? habit.completions.filter(c => !(c.completed && c.date.startsWith(date)))
                    : [...(habit.completions || []), { id: Date.now(), date, completed: true, created_at }];
                return withStats({ ...habit, completions });
            })
        );
    };

    const showMilestone = (habit, date) => {
        const streak = getCurrentStreak({
            completions: [...(habit.completions || []), { date, completed: true }],
        });
        if (!milestones.includes(streak)) return;
        setAchievementPopup({
            icon: "medal",
            title: `${streak}-Day Streak!`,
            text: `You've completed ${habit.name} ${streak} days in a row!`,
        });
    };

    const completeHabit = async (id) => {
        const habit = habits.find((habit) => habit.id === id);
        if (!habit) {
            return;
        }

        const date = today();
        const wasDone = isCompletedOnDate(habit, date);
        const oldTime = habit.completions?.find((c) => c.completed && c.date.startsWith(date))?.created_at;
        toggleDay(id, date);
        setLastCheck({ id, done: !wasDone });
        if (!wasDone) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        try {
            const response = await api.post(`/habits/${id}/complete`, { date });
            const award = response.data?.unlocked_achievements?.[0];
            if (award) {
                setAchievementPopup({ title: award.title, ...awards[award.id] });
            } else if (!wasDone) {
                showMilestone(habit, date);
            }
        } catch (error) {
            console.log("Complete error:", error.response?.data || error.message);
            toggleDay(id, date, oldTime); // put it back
            setLastCheck(null);
            showSaveError();
        }
    };

    const deleteHabit = async (id) => {
        const index = habits.findIndex((habit) => habit.id === id);
        const habit = habits[index];
        setHabits((prev) => prev.filter((habit) => habit.id !== id));
        try {
            await api.delete(`/habits/${id}`);
        } catch (error) {
            console.log("Delete error:", error.response?.data || error.message);
            setHabits((prev) => [...prev.slice(0, index), habit, ...prev.slice(index)]); // put it back
            showSaveError();
        }
    };

    const resetHabit = async (id) => {
        const replaceHabit = (newHabit) =>
            setHabits((prev) => prev.map((habit) => (habit.id === id ? newHabit : habit)));
        const oldHabit = habits.find((habit) => habit.id === id);

        replaceHabit(withStats({ ...oldHabit, completions: [] }));
        try {
            await api.delete(`/habits/${id}/reset`);
        } catch (error) {
            console.log("Reset habit error:", error.response?.data || error.message);
            replaceHabit(oldHabit);
            showSaveError();
        }
    };

    const clearHabits = async () => {
        try {
            await api.delete("/habits/delete-all");
            setHabits([]);
        } catch (error) {
            console.log("Clear habits error:", error.response?.data || error.message);
            Alert.alert("Couldn't delete your habits. Try again.");
        }
    };

    return (
        <HabitContext.Provider value={{
            habits,
            loading,
            loadError,
            retryLoading,
            addHabit,
            updateHabit,
            completeHabit,
            lastCheck,
            deleteHabit,
            resetHabit,
            clearHabits,
            achievementPopup,
            setAchievementPopup,
        }}>
            {children}
        </HabitContext.Provider>
    );
};

export const useHabits = () => useContext(HabitContext);

// runs after a tap on a check, but not when a page opens or loads again
export function useOnCheck(play) {
    const { lastCheck } = useHabits();
    const seen = useRef(lastCheck);

    useLayoutEffect(() => {
        if (seen.current === lastCheck) return;
        seen.current = lastCheck;
        if (lastCheck) play(lastCheck);
    }, [lastCheck]);
}