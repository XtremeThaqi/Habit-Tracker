import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import * as SQLite from "expo-sqlite";


const C = createContext(null);

const key = "habit-data";


export const today = () => {
    return new Date()
        .toISOString()
        .slice(0, 10);
};


const calc = (h) => {

    const history = h.history || {};

    const dates = Object
        .keys(history)
        .filter((d) => history[d])
        .sort()
        .reverse();


    const currentDay = today();


    let streak = 0;

    let d = new Date(
        currentDay + "T12:00:00"
    );


    while (history[d.toISOString().slice(0, 10)]) {

        streak++;

        d.setDate(
            d.getDate() - 1
        );
    }


    if (!history[currentDay] && dates[0]) {

        d = new Date(
            currentDay + "T12:00:00"
        );

        d.setDate(
            d.getDate() - 1
        );


        streak = 0;


        while (history[d.toISOString().slice(0, 10)]) {

            streak++;

            d.setDate(
                d.getDate() - 1
            );
        }
    }


    let longest = 0;
    let run = 0;


    Object
        .keys(history)
        .sort()
        .forEach((x) => {

            if (history[x]) {

                run++;

                longest = Math.max(
                    longest,
                    run
                );

            } else {

                run = 0;

            }

        });


    return {
        ...h,
        streak,
        longest,
        total: dates.length,
    };
};



export function HabitProvider({ children }) {


    const [db, setDb] = useState(null);


    const [ready, setReady] = useState(false);


    const [data, setData] = useState({

        onboarded: false,

        habits: [],

        achievements: {},

    });



    useEffect(() => {


        async function load() {

            try {

                const x = await SQLite.openDatabaseAsync(
                    "habit.db"
                );


                await x.execAsync(`
                    CREATE TABLE IF NOT EXISTS storage (
                        key TEXT PRIMARY KEY NOT NULL,
                        value TEXT NOT NULL
                    );
                `);


                const result = await x.getFirstAsync(
                    "SELECT value FROM storage WHERE key=?",
                    [key]
                );


                if (result) {

                    setData(
                        JSON.parse(result.value)
                    );

                }


                setDb(x);


            } catch (error) {

                console.log(
                    "Database error:",
                    error
                );

            }


            setReady(true);

        }


        load();


    }, []);




    const save = async (next) => {


        setData(next);


        if (db) {

            await db.runAsync(

                "INSERT OR REPLACE INTO storage (key,value) VALUES (?,?)",

                [
                    key,
                    JSON.stringify(next),
                ]

            );

        }

    };



    const update = (fn) => {

        save(
            fn(data)
        );

    };




    const value = useMemo(() => {


        const calculatedHabits =
            data.habits.map(calc);



        return {


            ready,


            onboarded:
                data.onboarded,



            habits:
                calculatedHabits,



            achievements:
                data.achievements || {},



            setOnboarded: () =>
                update((x) => ({
                    ...x,
                    onboarded: true,
                })),



            addHabit:
                (name, emoji) =>
                    update((x) => ({

                        ...x,

                        habits: [

                            ...x.habits,

                            {

                                id:
                                    Date.now().toString(),

                                name,

                                emoji,

                                createdAt:
                                    today(),

                                history: {},

                            },

                        ],

                    })),



            toggle:
                (id) =>
                    update((x) => ({

                        ...x,

                        habits:
                            x.habits.map((h) =>

                                h.id === id

                                    ? {

                                        ...h,

                                        history: {

                                            ...h.history,

                                            [today()]:
                                                !h.history[today()],
                                        },
                                    }
                                    : h
                            ),
                    })),

            remove:
                (id) =>
                    update((x) => ({

                        ...x,

                        habits:
                            x.habits.filter(
                                (h) => h.id !== id
                            ),

                    })),

            habit:
                (id) =>
                    calculatedHabits.find(
                        (h) => h.id === id
                    ),


        };


    }, [data, db, ready]);

    return (

        <C.Provider value={value}>

            {children}

        </C.Provider>

    );

}

export function useHabits() {

    return useContext(C);

}