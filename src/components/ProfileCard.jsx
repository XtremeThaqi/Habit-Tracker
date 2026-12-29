import { useCallback } from "react";
import { Pressable, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Avatar from "./Avatar";
import Text from "./Text";
import { useAuth } from "../context/AuthContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// the picture, the name and the email. With onPress a tap on the name opens a page
export default function ProfileCard({ onPress }) {
    const { user, token, loadProfile } = useAuth();
    const { colors } = useLook().look;
    const s = useStyles();

    // the name is missing if the app was opened offline
    useFocusEffect(
        useCallback(() => {
            if (token && !user) loadProfile();
        }, [token, user])
    );

    return (
        <View style={s.row}>
            <Avatar />
            <Pressable
                style={s.main}
                onPress={onPress}
                disabled={!onPress}
                accessible={!!onPress}
                accessibilityRole={onPress && "button"}
                accessibilityLabel={onPress && "Account"}
            >
                <View style={s.info}>
                    <Text style={s.name} numberOfLines={1}>{user?.name}</Text>
                    <Text style={s.email} numberOfLines={1}>{user?.email}</Text>
                </View>
                {onPress && <MaterialCommunityIcons name="chevron-right" size={24} color={colors.muted} />}
            </Pressable>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    row: {
        flexDirection: "row",
        alignItems: "center",
    },

    main: {
        flex: 1,
        minHeight: 62,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 16,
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
