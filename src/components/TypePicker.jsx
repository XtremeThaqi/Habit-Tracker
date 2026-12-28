import { Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// name is the type in the API
const types = [
    { name: "check", title: "Check", icon: "check" },
    { name: "metric", title: "Count", icon: "counter" },
    { name: "timer", title: "Timer", icon: "timer-outline" },
];

export default function TypePicker({ type, onPick }) {
    const { colors, typeIcons } = useLook().look;
    const s = useStyles();

    return (
        <View style={s.card}>
            {types.map(({ name, title, icon }) => {
                const chosen = name === type;
                return (
                    <Pressable
                        key={name}
                        style={[s.type, chosen && s.chosen]}
                        onPress={() => onPick(name)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: chosen }}
                        accessibilityLabel={title}
                    >
                        {typeIcons && (
                            <MaterialCommunityIcons name={icon} size={20} color={chosen ? colors.onDone : colors.muted} />
                        )}
                        <Text style={[s.text, chosen && s.chosenText]}>{title}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, radius, card }) => ({
    card: {
        ...card,
        flexDirection: "row",
        gap: 4,
        padding: 5,
    },

    type: {
        flex: 1,
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        borderRadius: Math.min(radius, 17),
    },

    chosen: {
        backgroundColor: colors.done,
    },

    text: {
        color: colors.text,
        fontFamily: fonts.chip,
        fontSize: 15,
    },

    chosenText: {
        color: colors.onDone,
        fontFamily: fonts.bold,
    },
}));
