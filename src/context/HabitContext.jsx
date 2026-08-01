import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "./AuthContext";
import { today } from "../utils/date";
import * as Notifications from "expo-notifications";

const HabitContext = createContext();

export const HabitProvider = ({ children }) => {
    const { user, loading: authLoading } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [achievementPopup, setAchievementPopup] = useState(null);

    const calculateLocalStats = (completions) => {
        // 1. Calculate Total Completions
        const uniqueDates = new Set(
            [...(completions || [])]
                .filter(c => c.completed !== false)
                .map(c => c.date.slice(0, 10))
        );
        const total = uniqueDates.size;

        let streak = 0;
        let completion_percentage = 0;

        if (total === 0) return { total, streak, completion_percentage };

        // 2. Generate an array of the LAST 30 DAYS (including today)
        const last30Days = [];
        for (let i = 0; i < 30; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            last30Days.push(d.toISOString().slice(0, 10));
        }

        // 3. Calculate Current Streak (Start from today, move backwards)
        let currentStreak = 0;
        for (const day of last30Days) {
            if (uniqueDates.has(day)) {
                currentStreak++;
            } else {
                break; // Stop immediately on the first missed day
            }
        }
        streak = currentStreak;

        // 4. Calculate Completion Percentage (Over the last 30 days)
        let completedDaysInPeriod = 0;
        for (const day of last30Days) {
            if (uniqueDates.has(day)) {
                completedDaysInPeriod++;
            }
        }

        completion_percentage = Math.round((completedDaysInPeriod / 30) * 100);

        return { total, streak, completion_percentage };
    };

    const fetchHabits = async () => {
        try {
            const response = await api.get("/habits");
            const rawHabits = response.data.data || [];
            const correctedHabits = rawHabits.map(habit => {
                const { total, streak, completion_percentage } = calculateLocalStats(habit.completions);
                return { ...habit, total, streak, completion_percentage };
            });
            setHabits(correctedHabits);
        } catch (error) {
            console.log("Fetch habits error:", error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            setHabits([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        fetchHabits();
    }, [authLoading, user]);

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
            setHabits(prev => prev.map(habit => (habit.id === id ? { ...habit, ...updatedHabit } : habit)));
            return updatedHabit;
        } catch (error) {
            console.log("Update habit error:", error.response?.data || error.message);
            return null;
        }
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
        setHabits(prev =>
            prev.map(habit => {
                if (habit.id !== id) return habit;
                const exists = habit.completions?.some(
                    completion => completion.date.startsWith(date) && completion.completed
                );
                let newCompletions;
                if (exists) {
                    newCompletions = habit.completions.filter(
                        completion => !(completion.date.startsWith(date) && completion.completed)
                    );
                } else {
                    newCompletions = [...(habit.completions || []), { id: Date.now(), date, completed: true }];
                }
                const { total, streak, completion_percentage } = calculateLocalStats(newCompletions);
                return { ...habit, completions: newCompletions, total, streak, completion_percentage };
            })
        );
        try {
            const response = await api.post(`/habits/${id}/complete`, { date });
            if (response.data?.unlocked_achievements?.length) {
                setAchievementPopup(response.data.unlocked_achievements[0]);
            }
        } catch (error) {
            console.log("Complete error:", error.response?.data || error.message);
            await fetchHabits();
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