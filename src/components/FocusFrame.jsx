import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Button from "./Button";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// the name and the buttons around the time. children are behind them
export default function FocusFrame({ title, isRunning, onClose, onPause, onFinish, children }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { top, bottom } = useSafeAreaInsets();

    return (
        <View style={s.screen}>
            {children}
            <View style={[s.header, { top: top + 9 }]}>
                <Text style={s.title} numberOfLines={1}>{title}</Text>
                <Pressable style={s.close} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close">
                    <MaterialCommunityIcons name="close" size={26} color={colors.text} />
                </Pressable>
            </View>
            <View style={[s.buttons, { bottom: Math.max(bottom, 26) }]}>
                <Pressable
                    style={[s.button, s.pause]}
                    onPress={onPause}
                    accessibilityRole="button"
                >
                    <Text style={s.pauseText}>{isRunning ? "Pause" : "Go on"}</Text>
                </Pressable>
                <Button title="Finish" style={s.button} onPress={onFinish} />
            </View>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, buttonRadius }) => ({
    screen: {
        flex: 1,
        overflow: "hidden",
        backgroundColor: colors.bg,
    },

    header: {
        position: "absolute",
        left: 20,
        right: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    title: {
        flexShrink: 1,
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 18,
    },

    close: {
        width: 50,
        height: 46,
        alignItems: "center",
        justifyContent: "center",
    },

    buttons: {
        position: "absolute",
        left: 20,
        right: 20,
        flexDirection: "row",
        gap: 10,
    },

    button: {
        flex: 1,
        height: 58,
        paddingHorizontal: 0,
    },

    pause: {
        alignItems: "center",
        justifyContent: "center",
        borderRadius: buttonRadius,
        borderWidth: 2,
        borderColor: colors.text,
    },

    pauseText: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 17,
    },
}));
