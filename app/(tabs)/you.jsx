import { useCallback } from "react";
import { ScrollView, View } from "react-native";
import { useFocusEffect } from "expo-router";
import Screen from "../../src/components/Screen";
import ProfileCard from "../../src/components/ProfileCard";
import ReminderCard from "../../src/components/ReminderCard";
import Row from "../../src/components/Row";
import Heading from "../../src/components/Heading";
import LookPicker from "../../src/components/LookPicker";
import { useParts } from "../../src/components/parts";
import { useAuth } from "../../src/context/AuthContext";
import { useHabits } from "../../src/context/HabitContext";
import { showAlert } from "../../src/utils/alert";
import { createStyles } from "../../src/utils/createStyles";
import { canRemind, needsHomeScreen } from "../../src/utils/notifications";
import { openPage } from "../../src/utils/pages";

export default function You() {
    const s = useStyles();
    const { PageTop } = useParts();
    const { clearHabits } = useHabits();
    const { user, token, loadProfile, logout, deleteAccount } = useAuth();

    // the name is missing if the app was opened offline
    useFocusEffect(
        useCallback(() => {
            if (token && !user) loadProfile();
        }, [token, user])
    );

    const askClearHabits = () => {
        showAlert(
            "Clear All Habits",
            "Are you sure you want to delete all your habits? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: clearHabits },
            ]
        );
    };

    // two questions, because nothing can bring an account back
    const askDeleteAccount = () => {
        showAlert(
            "Delete Account?",
            "This action is permanent. All of your habits, streaks, and account data will be deleted forever.",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Continue", onPress: askDeleteAccountAgain },
            ]
        );
    };

    const askDeleteAccountAgain = () => {
        showAlert(
            "Are you absolutely sure?",
            "This cannot be undone. Are you certain you want to permanently erase your profile?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete Account", style: "destructive", onPress: deleteAccount },
            ]
        );
    };

    return (
        <Screen top={<PageTop title="You" command="you" />}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                <ProfileCard />

                <Heading style={s.lookHeading}>Look</Heading>
                <LookPicker />

                {(canRemind || needsHomeScreen) && (
                    <>
                        <Heading style={s.reminderHeading}>Reminder</Heading>
                        <ReminderCard />
                    </>
                )}

                <View style={s.card}>
                    <Row icon="shield-check-outline" title="Privacy" arrow onPress={() => openPage("/privacy")} />
                    <Row icon="logout" title="Log out" line onPress={logout} />
                    <Row icon="restart" title="Delete all habits" danger line onPress={askClearHabits} />
                    <Row icon="trash-can-outline" title="Delete account" danger line onPress={askDeleteAccount} />
                </View>
            </ScrollView>
        </Screen>
    );
}

const useStyles = createStyles(({ card, contentTop, tabSpace }) => ({
    content: {
        paddingHorizontal: 20,
        paddingTop: contentTop,
        paddingBottom: tabSpace,
    },

    lookHeading: {
        marginTop: 18,
    },

    reminderHeading: {
        marginTop: 16,
    },

    card: {
        ...card,
        marginTop: 12,
    },
}));
