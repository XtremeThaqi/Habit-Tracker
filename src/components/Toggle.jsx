import { Pressable, Switch } from "react-native";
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
                accessibilityLabel={label}
            >
                <Text style={[s.text, value && s.on]}>{value ? "[on]" : "[off]"}</Text>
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
            activeThumbColor={colors.onDone} // web only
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
}));
