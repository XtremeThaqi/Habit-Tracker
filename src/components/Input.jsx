import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// a text field with a label. password adds the eye button
export default function Input({ label, password, onLayout, ...props }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const [visible, setVisible] = useState(false);

    return (
        <View onLayout={onLayout}>
            <Text style={s.label}>{label}</Text>
            <View style={s.box}>
                <TextInput
                    {...props}
                    accessibilityLabel={label}
                    placeholderTextColor={colors.muted}
                    autoCorrect={false}
                    secureTextEntry={password && !visible}
                    style={s.input}
                />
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

const useStyles = createStyles(({ colors, fonts, radius }) => ({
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
        borderRadius: radius,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.card,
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

    eye: {
        width: 56,
        alignItems: "center",
        justifyContent: "center",
    },
}));
