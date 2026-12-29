import { Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// one row of a card. arrow = it opens a page. children go to the right, for example a switch
export default function Row({ icon, title, text, value, onPress, disabled, danger, line, arrow, height = 50, children }) {
    const { colors } = useLook().look;
    const s = useStyles();

    return (
        <View style={[s.row, { height: line ? height + 1 : height }, line && s.line, disabled && s.disabled]}>
            <Pressable
                style={s.main}
                onPress={onPress}
                disabled={disabled || !onPress}
                accessibilityRole={onPress ? "button" : undefined}
            >
                <MaterialCommunityIcons name={icon} size={23} color={danger ? colors.danger : colors.muted} />
                <View style={s.info}>
                    <Text style={[s.title, text && s.bold, danger && s.danger]}>{title}</Text>
                    {text && <Text style={s.text}>{text}</Text>}
                </View>
                {value && <Text style={s.value}>{value}</Text>}
                {arrow && <MaterialCommunityIcons name="chevron-right" size={22} color={colors.muted} />}
            </Pressable>
            {children}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
    },

    line: {
        borderTopWidth: 1,
        borderTopColor: colors.line,
    },

    disabled: {
        opacity: 0.45,
    },

    main: {
        flex: 1,
        height: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },

    info: {
        flex: 1,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: sizes.row,
    },

    bold: {
        fontFamily: fonts.heading,
        fontSize: 17,
    },

    danger: {
        color: colors.danger,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 18,
    },

    value: {
        color: colors.muted,
        fontFamily: fonts.semibold,
        fontSize: sizes.row,
    },
}));
