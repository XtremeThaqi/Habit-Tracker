import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme";

// put it under the ScrollView, so the page never goes behind it
export default function BottomButton({ title, onPress, disabled, dark }) {
    return (
        <View style={s.box}>
            <Pressable
                onPress={onPress}
                disabled={disabled}
                accessibilityRole="button"
                style={[s.button, dark && s.dark, disabled && s.disabled]}
            >
                <Text style={[s.text, dark && s.darkText, disabled && s.disabledText]}>{title}</Text>
            </Pressable>
        </View>
    );
}

const s = StyleSheet.create({
    box: {
        backgroundColor: colors.bg,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
    },

    button: {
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
