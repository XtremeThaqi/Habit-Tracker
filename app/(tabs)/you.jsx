import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { ScrollView, View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";
import { useAuth } from "../../src/context/AuthContext";
import Screen from "../../src/components/Screen";
import ProfileCard from "../../src/components/profile/ProfileCard";
import PreferenceRow from "../../src/components/preferences/PreferenceRow";
import ReminderCard from "../../src/components/reminders/ReminderCard";
import ClearHabitsRow from "../../src/components/account/ClearHabitsRow";
import LogoutRow from "../../src/components/account/LogoutRow";
import DeleteAccountRow from "../../src/components/account/DeleteAccountRow";

export default function You() {
    const { clearHabits } = useHabits();
    const { user, token, loadProfile, updateAvatar, logout, deleteAccount } = useAuth();

    // the name is missing if the app was opened offline
    useFocusEffect(
        useCallback(() => {
            if (token && !user) loadProfile();
        }, [token, user])
    );

    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) return;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            const image = result.assets[0];
            await updateAvatar(image);
        }
    };

    return (
        <Screen style={s.listContainer}>
            <View style={s.topButtonWrapper}>
                <Pressable onPress={pickImage} style={s.topButton}>
                    <Ionicons name="create-outline" size={24} color={colors.text} />
                </Pressable>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.container}
            >
                <View style={s.profileSection}>
                    <ProfileCard />
                </View>

                <Text style={s.groupLabel}>SETTINGS</Text>
                <View style={s.groupCard}>
                    <ReminderCard />
                    <View style={s.divider} />
                    <PreferenceRow
                        icon="moon-outline"
                        title="Dark Mode"
                        subtitle="Dark theme enabled"
                        toggle
                        value={true}
                        onToggle={() => { }}
                    />
                </View>

                <Text style={s.groupLabel}>ACCOUNT</Text>
                <View style={s.groupCard}>
                    <ClearHabitsRow onPress={clearHabits} />
                    <View style={s.divider} />
                    <LogoutRow onPress={logout} />
                    <View style={s.divider} />
                    <DeleteAccountRow onPress={deleteAccount} />
                </View>
            </ScrollView>
        </Screen>
    );
}

const s = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 120,
    },

    topButtonWrapper: {
        display: "flex",
        width: "100%",
        alignItems: "flex-end",
        paddingTop: 10,
        paddingHorizontal: 20,
    },

    topButton: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 45,
        height: 45,
        borderRadius: 22,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
    },

    profileSection: {
        marginTop: 10,
        marginBottom: 30,
    },

    groupLabel: {
        color: colors.muted,
        fontSize: 13,
        fontWeight: "800",
        letterSpacing: 1,
        marginBottom: 10,
        marginTop: 20,
        textTransform: "uppercase",
    },

    groupCard: {
        backgroundColor: colors.card,
        borderRadius: 26,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: "hidden",
        paddingVertical: 4,
    },

    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginHorizontal: 16,
    },

    listContainer: {
        flex: 1,
        backgroundColor: colors.bg,
    },
});