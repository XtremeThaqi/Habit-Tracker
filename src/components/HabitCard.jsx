import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "../api/api";
import { useAuth } from "../context/AuthContext";

const HabitContext = createContext();

export const today = () => {
    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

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

    const [achievementPopup, setAchievementPopup] =
        useState(null);



    const fetchHabits = async () => {

        try {

            const response =
                await api.get("/habits");


            setHabits(
                response.data.data || []
            );


        } catch (error) {

            console.log(
                "Fetch habits error:",
                error.response?.data ||
                error.message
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

            setHabits([]);

            setLoading(false);

            return;

        }


        setLoading(true);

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


            const response =
                await api.post(
                    "/habits",
                    {
                        name,
                        emoji,
                        start_time,
                        end_time,
                    }
                );


            const newHabit =
                response.data.data;



            setHabits(prev => [
                newHabit,
                ...prev,
            ]);



            return newHabit;



        } catch (error) {


            console.log(
                "Add habit error:",
                error.response?.data ||
                error.message
            );


        }

    };





    const updateHabit = async (
        id,
        data
    ) => {


        setHabits(prev =>
            prev.map(habit =>
                habit.id === id
                    ? {
                        ...habit,
                        ...data,
                    }
                    : habit
            )
        );



        try {


            await api.put(
                `/habits/${id}`,
                data
            );



        } catch (error) {


            console.log(
                "Update habit error:",
                error.response?.data ||
                error.message
            );


            await fetchHabits();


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
                    (habit.completions || [])
                        .some(
                            completion =>
                                completion.date.startsWith(date) &&
                                completion.completed
                        );



                newCompletedState =
                    !exists;



                return {

                    ...habit,


                    completions: exists

                        ? habit.completions.filter(
                            completion =>
                                !(
                                    completion.date.startsWith(date) &&
                                    completion.completed
                                )
                        )


                        : [
                            ...(habit.completions || []),

                            {
                                id: Date.now(),
                                date,
                                completed: true,
                            },

                        ],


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
                response.data?.unlocked_achievements?.length
            ) {


                setAchievementPopup(
                    response.data
                        .unlocked_achievements[0]
                );


            }



            await fetchHabits();



        } catch (error) {


            console.log(
                "Complete error:",
                error.response?.data ||
                error.message
            );


            await fetchHabits();


        }

    };






    const deleteHabit = async (id) => {


        setHabits(prev =>
            prev.filter(
                habit =>
                    habit.id !== id
            )
        );



        try {


            await api.delete(
                `/habits/${id}`
            );



        } catch (error) {


            console.log(
                "Delete error:",
                error.response?.data ||
                error.message
            );


            await fetchHabits();


        }

    };






    const clearHabits = async () => {


        try {


            await api.delete(
                "/habits/delete-all"
            );


            setHabits([]);



        } catch (error) {


            console.log(
                "Clear habits error:",
                error.response?.data ||
                error.message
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

                updateHabit,

                completeHabit,

                deleteHabit,

                clearHabits,



                toggle: completeHabit,

                remove: deleteHabit,



                achievementPopup,

                setAchievementPopup,



                habit: (id) =>
                    habits.find(
                        habit =>
                            habit.id === id
                    ),

            }}
        >

            {children}

        </HabitContext.Provider>

    );

};





export const useHabits = () =>
    useContext(HabitContext);