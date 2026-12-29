import { View } from "react-native";
import BackPage from "../src/components/BackPage";
import Heading from "../src/components/Heading";
import ProfileCard from "../src/components/ProfileCard";
import Row from "../src/components/Row";
import { useAuth } from "../src/context/AuthContext";
import { useHabits } from "../src/context/HabitContext";
import { showAlert } from "../src/utils/alert";
import { createStyles } from "../src/utils/createStyles";
import { openPage } from "../src/utils/pages";

export default function Account() {
    const s = useStyles();
    const { clearHabits } = useHabits();
    const { user, avatarSaving, changeAvatar, deleteAccount } = useAuth();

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
        <BackPage title="Account">
            <View style={s.profile}>
                <ProfileCard />
            </View>

            <View style={s.card}>
                <Row icon="camera-outline" title="Change picture" arrow disabled={avatarSaving} onPress={changeAvatar} />
                {user && !user.is_demo && (
                    <Row icon="lock-outline" title="Change password" arrow line onPress={() => openPage("/change-password")} />
                )}
            </View>

            <Heading style={s.heading}>Delete</Heading>
            <View style={s.card}>
                <Row
                    icon="restart"
                    title="Delete all habits"
                    text="Your account stays"
                    height={70}
                    danger
                    onPress={askClearHabits}
                />
                <Row
                    icon="trash-can-outline"
                    title="Delete account"
                    text="Everything is gone forever"
                    height={70}
                    danger
                    line
                    onPress={askDeleteAccount}
                />
            </View>
        </BackPage>
    );
}

const useStyles = createStyles(({ card }) => ({
    profile: {
        marginTop: 14,
        marginBottom: 24,
    },

    card,

    heading: {
        marginTop: 28,
    },
}));
