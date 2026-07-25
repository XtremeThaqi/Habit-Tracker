import {
    ScrollView,
    View,
    Text,
    StyleSheet,
    Alert,
} from "react-native";

import Screen from "../components/Screen";
import { colors } from "../theme";

import { useHabits } from "../context/HabitContext";
import { useAuth } from "../context/AuthContext";

import ProfileCard from "../components/profile/ProfileCard";
import PreferenceRow from "../components/preferences/PreferenceRow";
import ReminderCard from "../components/reminders/ReminderCard";

import ClearHabitsRow from "../components/account/ClearHabitsRow";
import LogoutRow from "../components/account/LogoutRow";
import FooterRow from "../components/footer/FooterRow";

export default function YouView() {

    const {
        clearHabits,
    } = useHabits();

    const {
        logout,
    } = useAuth();

    const handleClearHabits = () => {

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

                    onPress: () => {
                        clearHabits();
                    },
                },
            ]
        );

    };

    const handleLogout = () => {

        Alert.alert(
            "Log Out",
            "Are you sure you want to log out?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },

                {
                    text: "Log Out",
                    style: "destructive",

                    onPress: () => {
                        logout();
                    },
                },
            ]
        );

    };

    return (
        <Screen>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={s.container}
            >

                <View style={s.profileSection}>
                    <ProfileCard />
                </View>

                <View style={s.sectionGroup}>

                    <Text style={s.sectionTitle}>
                        Reminders
                    </Text>

                    <View style={s.section}>
                        <ReminderCard />
                    </View>

                </View>

                <View style={s.sectionGroup}>

                    <Text style={s.sectionTitle}>
                        Preferences
                    </Text>

                    <View style={s.section}>

                        <PreferenceRow
                            icon="moon-outline"
                            title="Dark Mode"
                            subtitle="Dark theme enabled"
                            toggle
                            value={true}
                            onToggle={() => { }}
                        />

                    </View>

                </View>

                <View style={s.sectionGroup}>

                    <Text style={s.sectionTitle}>
                        Account
                    </Text>

                    <View style={s.section}>

                        <ClearHabitsRow
                            onPress={handleClearHabits}
                        />

                    </View>

                    <View style={s.section}>

                        <LogoutRow
                            onPress={handleLogout}
                        />

                    </View>

                </View>

                <FooterRow />

            </ScrollView>

        </Screen>
    );
}

const s = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 120,
    },

    profileSection: {
        marginTop: 50,
        marginBottom: 25,
    },

    sectionGroup: {
        marginBottom: 20,
    },

    sectionTitle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 10,
    },

    section: {
        backgroundColor: colors.card,
        borderRadius: 22,
        padding: 5,
        marginBottom: 15,
    },
});