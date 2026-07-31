import { View, Text, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme";
import { useAuth } from "../../context/AuthContext";

export default function ProfileCard() {
    const { user } = useAuth();

    return (
        <View style={s.card}>
            <View style={s.avatarContainer}>
                {user?.avatar ? (
                    <Image source={{ uri: user.avatar }} style={s.avatar} />
                ) : (
                    <View style={s.avatarPlaceholder}>
                        <Ionicons name="person" size={48} color={colors.muted} />
                    </View>
                )}
            </View>
            <Text style={s.name}>{user?.name || "User"}</Text>
        </View>
    );
}

const s = StyleSheet.create({
    card: {
        alignItems: "center",
        paddingVertical: 15,
    },

    avatarContainer: {
        marginTop: 10,
    },
    
    avatar: {
        width: 130,
        height: 130,
        borderRadius: 100,
    },

    avatarPlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.cardSecondary,
        justifyContent: "center",
        alignItems: "center",
    },

    name: {
        color: colors.text,
        fontSize: 24,
        fontWeight: "700",
        marginTop: 14,
    },
});