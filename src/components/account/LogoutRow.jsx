import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../theme";

export default function LogoutRow({
    onPress,
}) {
    return (
        <Pressable
            onPress={onPress}
            style={s.row}
        >
            <Ionicons
                name="log-out-outline"
                size={24}
                color={colors.accent}
            />

            <View style={s.text}>
                <Text style={s.title}>
                    Log out
                </Text>

                <Text style={s.sub}>
                    Sign out of your account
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