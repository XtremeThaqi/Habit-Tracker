import { createContext, useContext, useEffect, useState } from "react";
import { Appearance, Platform } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { looks } from "../looks";

const LOOK_KEY = "@habit_look";
const LookContext = createContext();

export function LookProvider({ children }) {
    const [name, setName] = useState(null); // null until the saved name is loaded
    const [opening, setOpening] = useState(null); // "full" or "short" while it plays, "rows" right after the boot
    const [change, setChange] = useState(null); // see components/LookChange
    const calm = useReducedMotion();
    const look = looks[name] || looks.ink;

    useEffect(() => {
        AsyncStorage.getItem(LOOK_KEY)
            .then((saved) => setName(saved || "ink"))
            .catch(() => setName("ink"));
    }, []);

    // In Ink the alerts follow the phone. The other looks are always dark
    useEffect(() => {
        if (Platform.OS !== "web") Appearance.setColorScheme(look.dark ? "dark" : "auto");
    }, [look.dark]);

    // the bar of the browser has the colour of the look
    useEffect(() => {
        if (Platform.OS !== "web") return;
        document.querySelector("meta[name=theme-color]")?.setAttribute("content", look.colors.bg);
        document.body.style.backgroundColor = look.colors.bg;
    }, [look]);

    const setLook = (newName) => {
        if (newName === "terminal" && !calm) setOpening("full");
        setName(newName);
        AsyncStorage.setItem(LOOK_KEY, newName).catch((error) => console.log("Look error:", error.message));
    };

    // event = the tap, the circle grows from there
    const changeLook = (newName, event) => {
        const isGrowing = change && change.name !== look.name;
        if (newName === look.name || isGrowing) return;
        const { pageX: x = 195, pageY: y = 300 } = event.nativeEvent; // VoiceOver has no finger
        if (calm) setLook(newName);
        else setChange({ id: Date.now(), name: newName, x, y });
    };

    const values = {
        look, setLook, lookReady: name !== null,
        opening, setOpening,
        change, changeLook, endChange: () => setChange(null),
    };

    return (
        <LookContext.Provider value={values}>
            {children}
        </LookContext.Provider>
    );
}

export const useLook = () => useContext(LookContext);
