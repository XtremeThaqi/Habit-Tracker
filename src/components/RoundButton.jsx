import { Pressable, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme";

export default function RoundButton({ icon, label, onPress, size = 24 }) {
    return (
        <Pressable onPress={onPress} style={s.button} accessibilityRole="button" accessibilityLabel={label}>
            <MaterialCommunityIcons name={icon} size={size} color={colors.text} />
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
