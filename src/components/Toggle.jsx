import { Switch } from "react-native";
import { useLook } from "../context/LookContext";

export default function Toggle({ value, onChange, label }) {
    const { colors } = useLook().look;

    return (
        <Switch
            value={value}
            onValueChange={onChange}
            accessibilityLabel={label}
            trackColor={{ false: colors.missed, true: colors.done }}
            ios_backgroundColor={colors.missed}
            thumbColor={colors.onDone}
            activeThumbColor={colors.onDone} // web only
            style={{ alignSelf: "center" }} // iOS puts a Switch at the top without this
        />
    );
}
