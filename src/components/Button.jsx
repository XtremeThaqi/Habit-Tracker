import { ActivityIndicator, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

export default function Button({ title, icon, iconColor, onPress, disabled, loading, outline, style }) {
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
                <ActivityIndicator color={outline ? colors.outline : colors.onDone} />
            ) : (
                <>
                    {icon && <MaterialCommunityIcons name={icon} size={22} color={iconColor || colors.buttonIcon} />}
                    <Text style={[s.text, outline && s.outlineText, disabled && s.disabledText]}>{title}</Text>
                </>
            )}
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, buttonRadius }) => ({
    button: {
        height: sizes.button,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingHorizontal: 28,
        borderRadius: buttonRadius,
        backgroundColor: colors.done,
    },

    outline: {
        backgroundColor: colors.outlineFill,
        borderWidth: 2,
        borderColor: colors.outline,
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
        color: colors.outline,
    },

    disabledText: {
        color: colors.muted,
    },
}));
