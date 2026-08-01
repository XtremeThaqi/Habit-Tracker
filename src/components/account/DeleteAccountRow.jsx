import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme";

export default function DeleteAccountRow({ onPress }) {
    
    const handlePress = () => {
        // 1FA
        Alert.alert(
            "Delete Account?",
            "This action is permanent. All of your habits, streaks, and account data will be deleted forever.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Continue",
                    style: "default",
                    onPress: () => {
                    // 2FA
                        Alert.alert(
                            "Are you absolutely sure?",
                            "This cannot be undone. Are you certain you want to permanently erase your profile?",
                            [
                                { text: "Cancel", style: "cancel" },
                                {
                                    text: "Delete Account",
                                    style: "destructive",
                                    onPress: () => {
                                        if (onPress) onPress();
                                    }
                                }
                            ]
                        );
                    }
                }
            ]
        );
    };

    return (
        <Pressable onPress={handlePress} style={styles.row}>
            <View style={styles.iconBox}>
                <Ionicons name="trash-outline" size={24} color={colors.danger || "#FF453A"} />
            </View>
            <View style={styles.info}>
                <Text style={styles.title}>Delete Account</Text>
                <Text style={styles.subtitle}>Permanently remove your account and all data</Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 18,
    },

    iconBox: {
        borderRadius: 12,
        backgroundColor: colors.card2 || "#222",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    info: {
        flex: 1,
    },

    title: {
        color: colors.text || "#fff",
        fontSize: 16,
        fontWeight: "700",
    },

    subtitle: {
        color: colors.muted,
        fontSize: 12,
        marginTop: 3,
    },
});
// hi.