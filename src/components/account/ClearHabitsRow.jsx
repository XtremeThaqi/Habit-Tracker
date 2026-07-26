import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Alert,
} from "react-native";

import {
    Ionicons,
} from "@expo/vector-icons";

import {
    colors,
} from "../../theme";

export default function ClearHabitsRow({
    onPress,
}) {

    const confirmClear = () => {

        Alert.alert(
            "Clear All Habits",
            "Are you sure you want to delete all your habits? This action cannot be undone.",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },

                {
                    text: "Delete",
                    style: "destructive",
                    onPress,
                },
            ]
        );

    };

    return (
        <Pressable
            onPress={confirmClear}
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