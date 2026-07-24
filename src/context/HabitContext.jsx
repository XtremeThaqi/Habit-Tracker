import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "../api/api";
import { useAuth } from "./AuthContext";

const HabitContext = createContext();

export const today = () =>
    new Date().toISOString().slice(0, 10);

export const HabitProvider = ({ children }) => {
    const { user, loading: authLoading } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchHabits = async () => {
        try {
            const response = await api.get("/habits");

            console.log(
                "HABITS FROM API:",
                JSON.stringify(response.data, null, 2)
            );

            setHabits(response.data.data);

        } catch (error) {
            console.log(
                "Fetch habits error:",
                error.response?.data || error.message
            );
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {

        if (authLoading) {
            return;
        }

        if (!user) {
            setLoading(false);
            return;
        }

        fetchHabits();

    }, [authLoading, user]);



    const addHabit = async (name, emoji = null) => {

        try {

            const response =
                await api.post("/habits", {
                    name,
                    emoji,
                });


            setHabits(prev => [
                ...prev,
                response.data.data
            ]);


            return response.data.data;


        } catch (error) {

            console.log(
                "Add habit error:",
                error.response?.data || error.message
            );

        }

    };




    const completeHabit = async (id) => {
        try {
            console.log("Completing habit:", id);
            const response = await api.post(
                `/habits/${id}/complete`,
                {
                    completed: true,
                    date: new Date()
                        .toISOString()
                        .slice(0, 10),
                }
            );

            console.log(
                "Complete response:",
                response.data
            );

            await fetchHabits();
            return response.data;
        } catch (error) {

            console.log(
                "COMPLETE ERROR:",
                error.response?.data || error.message
            );

        }

    };

    const deleteHabit = async (id) => {

        try {

            await api.delete(
                `/habits/${id}`
            );


            setHabits(prev =>
                prev.filter(
                    habit => habit.id !== id
                )
            );


        } catch (error) {

            console.log(
                "Delete error:",
                error.response?.data || error.message
            );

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
                toggle: completeHabit,
                remove: deleteHabit,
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