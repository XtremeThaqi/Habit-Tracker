import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";

export default function RoundButton({ icon, label, onPress }) {
    return (
        <Pressable onPress={onPress} style={s.button} accessibilityRole="button" accessibilityLabel={label}>
            <Ionicons name={icon} size={24} color={colors.text} />
        </Pressable>
    );
}

const s = StyleSheet.create({
    button: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },
});
