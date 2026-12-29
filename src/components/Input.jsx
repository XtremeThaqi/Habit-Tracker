import { useState } from "react";
import { Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import TextField from "./TextField";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// a text field with a label. password adds the eye button, hint is a placeholder that can have two lines
export default function Input({ label, password, hint, onLayout, ...props }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const [visible, setVisible] = useState(false);

    return (
        <View onLayout={onLayout}>
            <Text style={s.label}>{label}</Text>
            <View style={s.box}>
                <TextField
                    {...props}
                    accessibilityLabel={label}
                    autoCorrect={false}
                    secureTextEntry={password && !visible}
                    style={s.input}
                />
                {hint && !props.value && (
                    <View style={s.hint}>
                        <Text style={s.hintText}>{hint}</Text>
                    </View>
                )}
                {password && (
                    <Pressable
                        style={s.eye}
                        onPress={() => setVisible(!visible)}
                        accessibilityRole="button"
                        accessibilityLabel={visible ? "Hide password" : "Show password"}
                    >
                        <MaterialCommunityIcons
                            name={visible ? "eye-off-outline" : "eye-outline"}
                            size={24}
                            color={colors.muted}
                        />
                    </Pressable>
                )}
            </View>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, radius, card }) => ({
    label: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 15,
        marginTop: 16,
        marginBottom: 8,
    },

    box: {
        height: 58,
        flexDirection: "row",
        ...card,
        borderWidth: 1,
        borderColor: colors.line,
    },

    input: {
        flex: 1,
        minWidth: 0, // web only
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 17,
        paddingHorizontal: 16,
        borderRadius: radius,
        outlineStyle: "none", // web only
    },

    // over the field, a tap goes through it
    hint: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 16,
        right: 56,
        justifyContent: "center",
        pointerEvents: "none",
    },

    hintText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.name,
        lineHeight: 20,
    },

    eye: {
        width: 56,
        alignItems: "center",
        justifyContent: "center",
    },
}));
