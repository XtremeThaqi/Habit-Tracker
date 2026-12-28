import { Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

export default function RoundButton({ icon, label, onPress, dark }) {
    const { colors } = useLook().look;
    const s = useStyles();

    return (
        <Pressable
            onPress={onPress}
            style={[s.button, dark && s.dark]}
            accessibilityRole="button"
            accessibilityLabel={label}
        >
            <MaterialCommunityIcons name={icon} size={24} color={dark ? colors.onDone : colors.text} />
        </Pressable>
    );
}

const useStyles = createStyles(({ colors }) => ({
    button: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.card,
    },

    dark: {
        backgroundColor: colors.done,
    },
}));
