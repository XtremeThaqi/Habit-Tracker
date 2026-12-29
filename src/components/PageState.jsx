import { ActivityIndicator, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Button from "./Button";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { openPage } from "../utils/pages";
import { useWaking, WAKING_TEXT } from "../utils/useWaking";

// what a tab shows instead of its page: loading, no connection or no habits
export default function PageState({ loading, error, onRetry, name = "habits", emptyText }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const waking = useWaking(loading);

    if (loading) {
        return (
            <View style={s.container}>
                <ActivityIndicator size="large" color={colors.muted} />
                {waking && <Text style={[s.text, s.waking]}>{WAKING_TEXT}</Text>}
            </View>
        );
    }

    if (error) {
        return (
            <View style={s.container}>
                <MaterialCommunityIcons name="wifi-off" size={64} color={colors.muted} />
                <Text style={s.title}>Can't load your {name}</Text>
                <Text style={s.text}>
                    Check your internet and try again. Your streaks are safe.
                </Text>
                <Button title="Try again" onPress={onRetry} />
            </View>
        );
    }

    return (
        <View style={s.container}>
            <MaterialCommunityIcons name="calendar-blank" size={64} color={colors.muted} />
            <Text style={s.title}>No habits yet</Text>
            <Text style={s.text}>{emptyText}</Text>
            <Button title="Add First Habit" onPress={() => openPage("/create")} />
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, tabSpace }) => ({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 40,
        paddingBottom: tabSpace - 30
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 24,
        textAlign: "center",
        marginTop: 16,
        marginBottom: 8,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22,
        textAlign: "center",
        maxWidth: 260,
        marginBottom: 28,
    },

    waking: {
        marginTop: 20,
    },
}));
