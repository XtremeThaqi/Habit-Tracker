import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "../api/api";
import { useAuth } from "./AuthContext";

const HabitContext = createContext();

export const today = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const isToday = (date) => date?.slice(0, 10) === today();

export const HabitProvider = ({ children }) => {
    const { user, loading: authLoading } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [achievementPopup, setAchievementPopup] = useState(null);

    // --- LOCAL CALCULATION HELPERS (MOVED TO TOP) ---
    const calculateLocalStats = (completions) => {
        const uniqueDates = new Set(
            [...(completions || [])]
                .filter(c => c.completed !== false)
                .map(c => c.date.slice(0, 10))
        );

        const total = uniqueDates.size;
        let streak = 0;
        let completion_percentage = 0;

        if (total === 0) return { total, streak, completion_percentage };

        // 1. Find the most recent completion date
        const sortedDates = Array.from(uniqueDates).sort();
        const latestDate = sortedDates[sortedDates.length - 1];

        // 2. Calculate streak going backwards from the LATEST date, not just today
        let count = 1;
        let d = new Date(latestDate);
        while (true) {
            d.setDate(d.getDate() - 1);
            const dStr = d.toISOString().slice(0, 10);
            if (uniqueDates.has(dStr)) {
                count++;
            } else {
                break;
            }
        }
        streak = count;

        // 3. Calculate accuracy within this active streak (matches your Details screen)
        let streakStartStr = latestDate;
        let checkDate = new Date(latestDate);
        checkDate.setDate(checkDate.getDate() - 1);

        while (uniqueDates.has(checkDate.toISOString().slice(0, 10))) {
            streakStartStr = checkDate.toISOString().slice(0, 10);
            checkDate.setDate(checkDate.getDate() - 1);
        }

        let totalDaysInStreak = 0;
        let missedDays = 0;
        let dayIterator = new Date(streakStartStr);
        const endDate = new Date(latestDate); // Stop at their last completion

        while (dayIterator.toISOString().slice(0, 10) <= endDate.toISOString().slice(0, 10)) {
            const dateStr = dayIterator.toISOString().slice(0, 10);
            totalDaysInStreak++;
            if (!uniqueDates.has(dateStr)) missedDays++;
            dayIterator.setDate(dayIterator.getDate() + 1);
        }

        completion_percentage = totalDaysInStreak > 0
            ? Math.round(((totalDaysInStreak - missedDays) / totalDaysInStreak) * 100)
            : 0;

        return { total, streak, completion_percentage };
    };

    const fetchHabits = async () => {
        try {
            const response = await api.get("/habits");
            const rawHabits = response.data.data || [];

            const correctedHabits = rawHabits.map(habit => {
                const { total, streak, completion_percentage } = calculateLocalStats(habit.completions);
                return {
                    ...habit,
                    total,
                    streak,
                    completion_percentage,
                };
            });

            if (__DEV__) {
                console.log("📋 HABITS FROM API:", correctedHabits);
            }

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

    const addHabit = async (name, emoji = null, start_time = null, end_time = null) => {
        try {
            const response = await api.post("/habits", { name, emoji, start_time, end_time });
            const newHabit = response.data.data;
            console.log("✅ CREATED HABIT:", newHabit);
            setHabits(prev => [newHabit, ...prev]);
            return newHabit;
        } catch (error) {
            console.log("Add habit error:", error.response?.data || error.message);
        }
    };

    const completeHabit = async (id) => {
        const date = today();
        let newCompletedState = false;

        setHabits(prev =>
            prev.map(habit => {
                if (habit.id !== id) return habit;

                const exists = habit.completions?.some(
                    completion => completion.date.startsWith(date) && completion.completed
                );
                newCompletedState = !exists;

                let newCompletions;
                if (exists) {
                    newCompletions = habit.completions.filter(
                        completion => !(completion.date.startsWith(date) && completion.completed)
                    );
                } else {
                    newCompletions = [
                        ...(habit.completions || []),
                        { id: Date.now(), date, completed: true },
                    ];
                }

                const { total, streak, completion_percentage } = calculateLocalStats(newCompletions);

                return {
                    ...habit,
                    completions: newCompletions,
                    total,
                    streak,
                    completion_percentage,
                };
            })
        );

        try {
            const response = await api.post(`/habits/${id}/complete`, {
                completed: newCompletedState,
                date,
            });

            if (response.data?.unlocked_achievements?.length) {
                setAchievementPopup(response.data.unlocked_achievements[0]);
            }

        } catch (error) {
            console.log("Complete error:", error.response?.data || error.message);
            await fetchHabits();
        }
    };

    const deleteHabit = async (id) => {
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
                    ? {
                        ...habit,
                        completions: [],
                        streak: 0,
                        total: 0,
                        completion_percentage: 0,
                        last_completed_at: null,
                    }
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
            const response = await api.delete("/habits/delete-all");
            console.log("CLEAR HABITS RESPONSE:", response.data);
            setHabits([]);
        } catch (error) {
            console.log("Clear habits error:", error.response?.data || error.message);
        }
    };

    return (
        <HabitContext.Provider
            value={{
                habits,
                loading,
                fetchHabits,
                addHabit,
                completeHabit,
                deleteHabit,
                resetHabit,
                clearHabits,
                toggle: completeHabit,
                remove: deleteHabit,
                achievementPopup,
                setAchievementPopup,
                habit: (id) => habits.find((habit) => habit.id === id),
            }}
        >
            {children}
        </HabitContext.Provider>
    );
};

export const useHabits = () => useContext(HabitContext);