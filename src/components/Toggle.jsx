import { Platform, Pressable, Switch, View } from "react-native";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

export default function Toggle({ value, onChange, label }) {
    const { colors, textSwitch } = useLook().look;
    const s = useStyles();

    if (textSwitch) {
        return (
            <Pressable
                style={s.touch}
                onPress={() => onChange(!value)}
                accessibilityRole="switch"
                accessibilityState={{ checked: value }}
                aria-checked={value} // web only
                accessibilityLabel={label}
            >
                <Text style={[s.text, value && s.on]}>{value ? "[on]" : "[off]"}</Text>
            </Pressable>
        );
    }

    // the browser would draw a very small one
    if (Platform.OS === "web") {
        return (
            <Pressable
                style={[s.track, value && s.trackOn]}
                onPress={() => onChange(!value)}
                role="switch"
                aria-checked={value}
                aria-label={label}
            >
                <View style={[s.thumb, value && s.thumbOn]} />
            </Pressable>
        );
    }

    return (
        <Switch
            value={value}
            onValueChange={onChange}
            accessibilityLabel={label}
            trackColor={{ false: colors.missed, true: colors.done }}
            ios_backgroundColor={colors.missed}
            thumbColor={value ? colors.onDone : colors.thumbOff}
            style={{ alignSelf: "center" }} // iOS puts a Switch at the top without this
        />
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    // to the edge of the row, so it is easy to hit
    touch: {
        height: "100%",
        minWidth: 72,
        alignItems: "flex-end",
        justifyContent: "center",
        marginRight: -16,
        paddingRight: 16,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.row,
    },

    on: {
        color: colors.accent,
    },

    track: {
        width: 54,
        height: 32,
        padding: 3,
        borderRadius: 16,
        backgroundColor: colors.missed,
    },

    trackOn: {
        backgroundColor: colors.done,
    },

    thumb: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: colors.thumbOff,
        transitionDuration: "150ms",
    },

    thumbOn: {
        backgroundColor: colors.onDone,
        transform: "translateX(22px)",
    },
}));
