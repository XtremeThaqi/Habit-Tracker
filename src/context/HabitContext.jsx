import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "./AuthContext";

const HabitContext = createContext();

export const today = () => {

    const date = new Date();

    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        )
            .padStart(2, "0");


    const day =
        String(
            date.getDate()
        )
            .padStart(2, "0");


    return `${year}-${month}-${day}`;

};

export const isToday = (date) =>
    date?.slice(0, 10) === today();

export const HabitProvider = ({ children }) => {

    const {
        user,
        loading: authLoading,
    } = useAuth();

    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [achievementPopup, setAchievementPopup] = useState(null);

    const fetchHabits = async () => {
        try {
            const response = await api.get("/habits");

            if (__DEV__) {
                console.log("📋 HABITS FROM API:", response.data);
            }

            setHabits(response.data.data || []);
        }
        catch (error) {
            console.log(
                "Fetch habits error:",
                error.response?.data || error.message
            );
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            setLoading(false);
            return;
        }

        fetchHabits();

    }, [
        authLoading,
        user,
    ]);

    const addHabit = async (
        name,
        emoji = null,
        start_time = null,
        end_time = null
    ) => {
        try {
            const response = await api.post(
                "/habits",
                {
                    name,
                    emoji,
                    start_time,
                    end_time,
                }
            );

            setHabits(prev => [
                ...prev,
                response.data.data,
            ]);

            return response.data.data;
        }
        catch (error) {
            console.log(
                "Add habit error:",
                error.response?.data || error.message
            );
        }
    };

    const completeHabit = async (id) => {

        const date = today();

        let newCompletedState = false;


        setHabits(prev =>
            prev.map(habit => {


                if (habit.id !== id) {

                    return habit;

                }


                const exists =
                    habit.completions?.some(
                        c =>
                            c.date.startsWith(date) &&
                            c.completed
                    );


                newCompletedState =
                    !exists;


                return {

                    ...habit,


                    completions: exists

                        ? habit.completions.filter(
                            c =>
                                !(
                                    c.date.startsWith(date) &&
                                    c.completed
                                )
                        )


                        : [

                            ...(habit.completions || []),

                            {
                                id: Date.now(),

                                date,

                                completed: true,

                            }

                        ],



                    total: exists

                        ? Math.max(
                            0,
                            habit.total - 1
                        )

                        : habit.total + 1,

                };

            })
        );



        try {


            const response =
                await api.post(
                    `/habits/${id}/complete`,
                    {
                        completed:
                            newCompletedState,

                        date,
                    }
                );



            if (
                response.data
                    ?.unlocked_achievements
                    ?.length
            ) {

                setAchievementPopup(
                    response.data
                        .unlocked_achievements[0]
                );

            }


        }
        catch (error) {


            console.log(
                "Complete error:",
                error.response?.data ||
                error.message
            );


            fetchHabits();

        }

    };
    
    const deleteHabit = async (id) => {

        const removedHabit =
            habits.find(
                h => h.id === id
            );

        setHabits(prev =>
            prev.filter(
                h => h.id !== id
            )
        );

        try {
            await api.delete(
                `/habits/${id}`
            );
        }
        catch (error) {
            console.log(
                "Delete error:",
                error.response?.data || error.message
            );

            setHabits(prev => [
                ...prev,
                removedHabit,
            ]);
        }
    };

    const clearHabits = async () => {

        const oldHabits = habits;

        setHabits([]);

        try {
            await api.delete(
                "/habits/delete-all"
            );

            return true;
        }
        catch (error) {
            console.log(
                "Clear habits error:",
                error.response?.data || error.message
            );

            setHabits(oldHabits);

            return false;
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
                clearHabits,

                toggle: completeHabit,
                remove: deleteHabit,

                achievementPopup,
                setAchievementPopup,

                habit: (id) =>
                    habits.find(
                        h => h.id === id
                    ),
            }}
        >
            {children}
        </HabitContext.Provider>
    );
};

export const useHabits = () =>
    useContext(HabitContext);