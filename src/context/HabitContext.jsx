import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import api from "../api/api";
import { useAuth } from "./AuthContext";
import { today, getCurrentStreak, getLast30Days, isCompletedOnDate } from "../utils/dates";
import * as Notifications from "expo-notifications";

const HabitContext = createContext();

export const HabitProvider = ({ children }) => {
    const { user, token, loading: authLoading, checkAuth } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [achievementPopup, setAchievementPopup] = useState(null);

    const calculateLocalStats = (completions) => {
        const dates = new Set(
            (completions || []).filter(c => c.completed).map(c => c.date.slice(0, 10))
        );
        const last30Days = getLast30Days();
        const doneInPeriod = last30Days.filter(day => dates.has(day)).length;

        return {
            total: dates.size,
            streak: getCurrentStreak({ completions }),
            completion_percentage: Math.round((doneInPeriod / last30Days.length) * 100),
        };
    };

    const withStats = (habit) => ({ ...habit, ...calculateLocalStats(habit.completions) });

    const fetchHabits = async () => {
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
        // the profile is missing too if the app was opened offline
        if (!user) checkAuth();
        fetchHabits();
    };

    useEffect(() => {
        if (authLoading) return;
        if (!token) {
            setHabits([]);
            setLoadError(false);
            setLoading(false);
            return;
        }
        setLoading(true);
        fetchHabits();
    }, [authLoading, token]);

    const addHabit = async (name, emoji = null) => {
        try {
            const response = await api.post("/habits", {
                name,
                emoji,
            });
            const newHabit = response.data.data;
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

    const toggleDay = (id, date) => {
        setHabits(prev =>
            prev.map(habit => {
                if (habit.id !== id) return habit;
                const completions = isCompletedOnDate(habit, date)
                    ? habit.completions.filter(c => !(c.completed && c.date.startsWith(date)))
                    : [...(habit.completions || []), { id: Date.now(), date, completed: true }];
                return withStats({ ...habit, completions });
            })
        );
    };

    const completeHabit = async (id) => {
        const habit = habits.find((habit) => habit.id === id);
        if (!habit) {
            return;
        }

        try {
            await Notifications.cancelScheduledNotificationAsync(`habit-${id}`);
        } catch (e) { }

        const date = today();
        toggleDay(id, date);
        try {
            const response = await api.post(`/habits/${id}/complete`, { date });
            if (response.data?.unlocked_achievements?.length) {
                setAchievementPopup(response.data.unlocked_achievements[0]);
            }
        } catch (error) {
            console.log("Complete error:", error.response?.data || error.message);
            toggleDay(id, date); // put it back
            Alert.alert("Couldn't save. Check your connection.");
        }
    };

    const deleteHabit = async (id) => {
        // Cancel notification when habit is deleted too
        try {
            await Notifications.cancelScheduledNotificationAsync(`habit-${id}`);
        } catch (e) { }

        setHabits((prev) => prev.filter((habit) => habit.id !== id));
        try {
            await api.delete(`/habits/${id}`);
        } catch (error) {
            console.log("Delete error:", error.response?.data || error.message);
            await fetchHabits();
        }
    };

    const resetHabit = async (id) => {
        setHabits(prev =>
            prev.map(habit =>
                habit.id === id
                    ? { ...habit, completions: [], streak: 0, total: 0, completion_percentage: 0, last_completed_at: null }
                    : habit
            )
        );
        try {
            await api.delete(`/habits/${id}/reset`);
        } catch (error) {
            console.log("Reset habit error:", error.response?.data || error.message);
            await fetchHabits();
        }
    };

    const clearHabits = async () => {
        try {
            await api.delete("/habits/delete-all");
            setHabits([]);
        } catch (error) {
            console.log("Clear habits error:", error.response?.data || error.message);
        }
    };

    return (
        <HabitContext.Provider value={{
            habits,
            loading,
            loadError,
            retryLoading,
            fetchHabits,
            addHabit,
            updateHabit,
            completeHabit,
            deleteHabit,
            resetHabit,
            clearHabits,
            toggle: completeHabit,
            remove: deleteHabit,
            achievementPopup,
            setAchievementPopup,
            habit: (id) => habits.find((habit) => habit.id === id),
        }}>
            {children}
        </HabitContext.Provider>
    );
};

export const useHabits = () => useContext(HabitContext);