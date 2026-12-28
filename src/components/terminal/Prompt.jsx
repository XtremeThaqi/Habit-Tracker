import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
    Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from "react-native-reanimated";
import Text from "../Text";
import { useAuth } from "../../context/AuthContext";
import { createStyles } from "../../utils/createStyles";

// "Read 10 pages" is shown as read-10-pages
export const toCommand = (name) => name.trim().replace(/\s+/g, "-");

export function Cursor() {
    const s = useStyles();
    const time = useSharedValue(0);
    const blink = useAnimatedStyle(() => ({ opacity: time.value % 1 < 0.5 ? 1 : 0 }));

    useEffect(() => {
        time.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1);
        return () => cancelAnimation(time);
    }, []);

    return <Animated.View style={[s.cursor, blink]} />;
}

export function useFirstName() {
    const { user, profileLoading } = useAuth();
    if (!user && profileLoading) return ""; // it comes in a moment
    const name = user?.name?.trim().split(/\s+/)[0] || "me";
    return [...name.normalize("NFC")].slice(0, 12).join("");
}

// erblin@habit ~ $ stats
export default function Prompt({ command, cursor }) {
    const s = useStyles();
    const name = useFirstName();

    return (
        <View style={s.row}>
            <Text style={s.command} numberOfLines={1}>
                <Text style={s.name}>{name}@habit</Text>
                <Text style={s.sign}> ~ $ </Text>
                {command}
            </Text>
            {cursor && <Cursor />}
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
