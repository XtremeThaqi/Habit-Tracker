import { StyleSheet } from "react-native";
import { useLook } from "../context/LookContext";

// const useStyles = createStyles((look) => ({ ... })), and in the component: const s = useStyles()
export function createStyles(make) {
    const sheets = {}; // one StyleSheet per look

    return function useStyles() {
        const { look } = useLook();
        if (!sheets[look.name]) sheets[look.name] = StyleSheet.create(make(look));
        return sheets[look.name];
    };
}
