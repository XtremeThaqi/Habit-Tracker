import { useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useAuth } from "../context/AuthContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

export default function ProfileCard() {
    const { user, updateAvatar } = useAuth();
    const { colors } = useLook().look;
    const s = useStyles();
    const [uploading, setUploading] = useState(false);

    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert("Allow photos in your phone settings.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5, // the server refuses files over 5 MB
        });
        if (result.canceled) return;

        setUploading(true);
        await updateAvatar(result.assets[0]);
        setUploading(false);
    };

    return (
        <Pressable
            style={s.row}
            onPress={pickImage}
            disabled={uploading}
            accessibilityRole="button"
            accessibilityLabel="Change picture"
        >
            <View style={s.avatar}>
                {user?.avatar && <Image source={{ uri: user.avatar }} style={s.image} />}
                {user && !user.avatar && <Text style={s.letter}>{[...user.name][0].toUpperCase()}</Text>}
                {!user && <MaterialCommunityIcons name="account" size={34} color={colors.selectedText} />}
            </View>

            <View style={s.info}>
                <Text style={s.name} numberOfLines={1}>{user?.name}</Text>
                <Text style={s.email} numberOfLines={1}>{user?.email}</Text>
            </View>

            {uploading ? (
                <ActivityIndicator color={colors.muted} />
            ) : (
                <MaterialCommunityIcons name="camera-outline" size={24} color={colors.muted} />
            )}
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts, circle }) => ({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
    },

    avatar: {
        width: 62,
        height: 62,
        borderRadius: circle,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.selected,
        overflow: "hidden",
    },

    image: {
        width: "100%",
        height: "100%",
    },

    letter: {
        color: colors.selectedText,
        fontFamily: fonts.bold,
        fontSize: 28,
    },

    info: {
        flex: 1,
    },

    name: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 21,
        lineHeight: 26,
    },

    email: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 20,
    },
}));
