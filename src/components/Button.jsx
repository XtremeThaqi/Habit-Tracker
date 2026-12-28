import { ActivityIndicator, Pressable, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

export default function Button({ title, icon, onPress, disabled, loading, outline, style }) {
    const { colors } = useLook().look;
    const s = useStyles();

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled || loading}
            accessibilityRole="button"
            accessibilityLabel={title}
            style={[s.button, outline && s.outline, disabled && s.disabled, style]}
        >
            {loading ? (
                <ActivityIndicator color={colors.onDone} />
            ) : (
                <>
                    {icon && <MaterialCommunityIcons name={icon} size={22} color={colors.accent} />}
                    <Text style={[s.text, outline && s.outlineText, disabled && s.disabledText]}>{title}</Text>
                </>
            )}
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    button: {
        height: 58,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingHorizontal: 28,
        borderRadius: 29,
        backgroundColor: colors.done,
    },

    outline: {
        backgroundColor: colors.card,
        borderWidth: 2,
        borderColor: colors.text,
    },

    disabled: {
        backgroundColor: colors.weak,
    },

    text: {
        color: colors.onDone,
        fontFamily: fonts.bold,
        fontSize: 17,
    },

    outlineText: {
        color: colors.text,
    },

    disabledText: {
        color: colors.muted,
    },
}));
