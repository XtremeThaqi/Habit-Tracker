import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from "react-native";
import { colors } from "../../theme";
import { Ionicons } from "@expo/vector-icons";

export default function ClearHabitsRow({
    onPress,
}) {

    return (
        <Pressable
            onPress={onPress}
            style={s.row}
        >

            <Ionicons
                name="trash-outline"
                size={24}
                color={colors.accent}
            />

            <View style={s.text}>

                <Text style={s.title}>
                    Clear All Habits
                </Text>

                <Text style={s.sub}>
                    Remove all saved habits
                </Text>

            </View>

        </Pressable>
    );

}

const s = StyleSheet.create({

    row: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        gap: 14,
    },

    text: {
        flex: 1,
    },

    title: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "700",
    },

    sub: {
        color: colors.muted,
        marginTop: 4,
        fontSize: 13,
    },

});