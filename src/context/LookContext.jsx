import { createContext, useContext, useEffect, useState } from "react";
import { Appearance, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { looks } from "../looks";

const LOOK_KEY = "@habit_look";
const LookContext = createContext();

export function LookProvider({ children }) {
    const [name, setName] = useState(null); // null until the saved name is loaded
    const look = looks[name] || looks.ink;

    useEffect(() => {
        AsyncStorage.getItem(LOOK_KEY)
            .then((saved) => setName(saved || "ink"))
            .catch(() => setName("ink"));
    }, []);

    // the keyboard, the alerts and the time picker follow the look too
    useEffect(() => {
        if (Platform.OS !== "web") Appearance.setColorScheme(look.dark ? "dark" : "light");
    }, [look.dark]);

    const setLook = (newName) => {
        setName(newName);
        AsyncStorage.setItem(LOOK_KEY, newName).catch((error) => console.log("Look error:", error.message));
    };

    return (
        <LookContext.Provider value={{ look, setLook, lookReady: name !== null }}>
            {children}
        </LookContext.Provider>
    );
}

export const useLook = () => useContext(LookContext);
