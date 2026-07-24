import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import * as SQLite from "expo-sqlite";
import { awards } from "../data/awards";


const C = createContext(null);

const key = "habit-data";


export const today = () =>
    new Date().toISOString().slice(0, 10);



const calc = (h) => {

    const history = h.history || {};

    const dates = Object.keys(history)
        .filter(d => history[d])
        .sort()
        .reverse();



    let streak = 0;

    let d = new Date(
        today() + "T12:00:00"
    );


    while (
        history[d.toISOString().slice(0, 10)]
    ) {

        streak++;

        d.setDate(
            d.getDate() - 1
        );

    }



    let longest = 0;
    let run = 0;


    Object.keys(history)
        .sort()
        .forEach(date => {

            if (history[date]) {

                run++;

                longest = Math.max(
                    longest,
                    run
                );

            }
            else {

                run = 0;

            }

        });



    return {
        ...h,
        total: dates.length,
        streak,
        longest,
    };

};





function getLastDays(amount) {

    return Array.from(
        { length: amount },
        (_, i) => {

            const d = new Date();

            d.setDate(
                d.getDate() - i
            );

            return d
                .toISOString()
                .slice(0, 10);

        }
    );

}





export function HabitProvider({ children }) {


    const [db, setDb] = useState(null);

    const [ready, setReady] = useState(false);


    const [achievementPopup, setAchievementPopup] =
        useState(null);



    const [data, setData] = useState({

        onboarded: false,

        habits: [],

        achievements: {},

    });






    useEffect(() => {


        async function load() {


            try {


                const x =
                    await SQLite.openDatabaseAsync(
                        "habit.db"
                    );



                await x.execAsync(`
                    CREATE TABLE IF NOT EXISTS storage(
                        key TEXT PRIMARY KEY NOT NULL,
                        value TEXT NOT NULL
                    );
                `);



                const result =
                    await x.getFirstAsync(
                        "SELECT value FROM storage WHERE key=?",
                        [key]
                    );



                if (result) {

                    setData(
                        JSON.parse(
                            result.value
                        )
                    );

                }



                setDb(x);



            } catch (e) {

                console.log(
                    "DB ERROR",
                    e
                );

            }



            setReady(true);

        }



        load();


    }, []);







    const update = (fn) => {


        setData(current => {


            const next = fn(current);



            if (db) {

                db.runAsync(
                    "INSERT OR REPLACE INTO storage(key,value) VALUES(?,?)",
                    [
                        key,
                        JSON.stringify(next)
                    ]
                );

            }



            return next;


        });


    };









    const value = useMemo(() => {


        const calculatedHabits =
            data.habits.map(calc);





        return {

            ready,


            habits: calculatedHabits,


            onboarded:
                data.onboarded,



            achievements:
                data.achievements || {},



            achievementPopup,


            setAchievementPopup,








            setOnboarded: () => {


                update(x => ({

                    ...x,

                    onboarded: true

                }));


            },








            addHabit: (name, emoji) => {


                update(x => ({

                    ...x,


                    habits: [

                        ...x.habits,

                        {

                            id:
                                Date.now()
                                    .toString(),

                            name,

                            emoji,

                            createdAt:
                                today(),

                            history: {}

                        }

                    ]


                }));


            },









            toggle: (id) => {

                update(x => {

                    let popup = null;

                    const achievements = {
                        ...x.achievements
                    };


                    const habits = x.habits.map(h => {

                        if (h.id !== id)
                            return h;


                        const history = {
                            ...h.history,
                            [today()]:
                                !h.history[today()]
                        };


                        const updated = calc({
                            ...h,
                            history
                        });



                        if (history[today()]) {


                            const unlocked = awards.filter(a => {

                                if (achievements[a.id])
                                    return false;


                                if (a.type === "total") {
                                    return (
                                        updated.total >= a.goal
                                    );
                                }


                                if (a.type === "streak") {
                                    return (
                                        updated.streak >= a.goal
                                    );
                                }


                                if (a.type === "perfectWeek") {

                                    const days =
                                        getLastDays(7);


                                    return x.habits.every(
                                        habit =>
                                            days.every(
                                                day =>
                                                    habit.history?.[day]
                                            )
                                    );
                                }



                                if (a.type === "perfectMonth") {

                                    const days =
                                        getLastDays(30);


                                    return x.habits.every(
                                        habit =>
                                            days.every(
                                                day =>
                                                    habit.history?.[day]
                                            )
                                    );

                                }


                                return false;

                            });



                            if (unlocked.length > 0) {

                                const first = unlocked[0];


                                popup = [
                                    first.emoji,
                                    first.title,
                                    first.subtitle
                                ];


                                unlocked.forEach(a => {
                                    achievements[a.id] = true;
                                });

                            }


                        }



                        return {
                            ...h,
                            history
                        };

                    });



                    if (popup) {

                        setAchievementPopup(null);


                        setTimeout(() => {

                            setAchievementPopup(popup);

                        }, 50);

                    }



                    return {
                        ...x,
                        habits,
                        achievements
                    };


                });


            },

            remove: (id) => {


                update(x => ({

                    ...x,

                    habits:
                        x.habits.filter(
                            h => h.id !== id
                        )

                }));


            },


            habit: (id) =>

                calculatedHabits.find(
                    h => h.id === id
                )

        };



    }, [
        data,
        ready,
    ]);









    return (

        <C.Provider value={value}>

            {children}

        </C.Provider>
    );

}

export function useHabits() {
    return useContext(C);
}