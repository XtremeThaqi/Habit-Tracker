import { Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme";

// floats over the page, so give the ScrollView behind it a paddingBottom of 100
export default function BottomButton({ title, onPress, disabled, dark }) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            style={[s.button, dark && s.dark, disabled && s.disabled]}
        >
            <Text style={[s.text, dark && s.darkText, disabled && s.disabledText]}>{title}</Text>
        </Pressable>
    );
}

const s = StyleSheet.create({
    button: {
        position: "absolute",
        left: 20,
        right: 20,
        bottom: 16,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.orange,
    },

    dark: {
        backgroundColor: colors.cardSecondary,
    },

    disabled: {
        backgroundColor: colors.track,
    },

    text: {
        color: colors.onOrange,
        fontSize: 17,
        fontWeight: "700",
    },

    darkText: {
        color: colors.text,
    },

    disabledText: {
        color: colors.muted,
    },
});
