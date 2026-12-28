import { View } from "react-native";
import Text from "../Text";
import { useAuth } from "../../context/AuthContext";
import { createStyles } from "../../utils/createStyles";

// "Read 10 pages" is shown as read-10-pages
export const toCommand = (name) => name.trim().replace(/\s+/g, "-");

// erblin@habit ~ $ stats
export default function Prompt({ command, cursor }) {
    const { user } = useAuth();
    const s = useStyles();
    const firstName = user?.name?.trim().split(/\s+/)[0] || "me";
    const name = [...firstName.normalize("NFC")].slice(0, 12).join("");

    return (
        <View style={s.row}>
            <Text style={s.command} numberOfLines={1}>
                <Text style={s.name}>{name}@habit</Text>
                <Text style={s.sign}> ~ $ </Text>
                {command}
            </Text>
            {cursor && <View style={s.cursor} />}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        flexShrink: 1,
        flexDirection: "row",
        alignItems: "center",
    },

    command: {
        flexShrink: 1,
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 24,
    },

    name: {
        color: colors.accent,
    },

    sign: {
        color: colors.muted,
    },

    cursor: {
        width: 9,
        height: 18,
        marginLeft: 9,
        backgroundColor: colors.accent,
    },
}));
