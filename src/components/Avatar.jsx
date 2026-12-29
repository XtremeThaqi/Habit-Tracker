import { ActivityIndicator, Image, Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useAuth } from "../context/AuthContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// the round picture of the user, a tap changes it. The camera is only there without a picture
export default function Avatar() {
    const { user, avatarSaving, changeAvatar } = useAuth();
    const { colors } = useLook().look;
    const s = useStyles();

    return (
        <Pressable
            onPress={changeAvatar}
            disabled={avatarSaving}
            accessibilityRole="button"
            accessibilityLabel="Change picture"
            accessibilityState={{ busy: avatarSaving }}
        >
            <View style={s.avatar}>
                {user?.avatar && <Image source={{ uri: user.avatar }} style={s.image} />}
                {user && !user.avatar && !avatarSaving && <Text style={s.letter}>{[...user.name][0].toUpperCase()}</Text>}
                {!user && <MaterialCommunityIcons name="account" size={34} color={colors.selectedText} />}
                {avatarSaving && (
                    <View style={s.saving}>
                        <ActivityIndicator color="#FFFFFF" />
                    </View>
                )}
            </View>

            {user && !user.avatar && (
                <View style={s.camera}>
                    <MaterialCommunityIcons name="camera-outline" size={14} color={colors.text} />
                </View>
            )}
        </Pressable>
    );
}

const useStyles = createStyles(({ colors, fonts, circle }) => ({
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

    saving: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.overlay,
    },

    // the border has the colour of the page
    camera: {
        position: "absolute",
        right: -5,
        bottom: -5,
        width: 26,
        height: 26,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: circle,
        borderWidth: 2,
        borderColor: colors.sheet,
        backgroundColor: colors.card,
    },
}));
