import { Pressable, StyleSheet } from "react-native";
import { useParts } from "./parts";
import { useLook } from "../context/LookContext";

// plays over the app while the habits load. A tap skips it
export default function Opening() {
    const { look, opening, setOpening } = useLook();
    const { Opening: Picture } = useParts();
    const isFull = opening === "full";

    // after the boot of Terminal the habits print line by line, see terminal/HabitsPage
    const end = () => setOpening(look.name === "terminal" && isFull ? "rows" : null);

    return (
        <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpening(null)}
            accessibilityRole="button"
            accessibilityLabel="Skip"
        >
            <Picture isFull={isFull} onEnd={end} />
        </Pressable>
    );
}
