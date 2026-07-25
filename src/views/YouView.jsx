import {
    ScrollView,
    View,
    Text,
    StyleSheet,
} from "react-native";
import { useState } from "react";
import { colors } from "../theme";
import Screen from "../components/Screen";

import ProfileCard from "../components/profile/ProfileCard";
import PreferenceRow from "../components/preferences/PreferenceRow";
import ReminderCard from "../components/reminders/ReminderCard";
import { setHaptics as saveHaptics } from "../utils/haptics";

export default function YouView() {

    const [haptics, setHaptics] = useState(true);

    return (
        <Screen>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.container}
            >

                <View style={styles.profileSection}>
                    <ProfileCard />
                </View>

                <View style={styles.reminderSection}>

                    <Text style={styles.sectionTitle}>
                        Reminders
                    </Text>

                    <View style={styles.section}>
                        <ReminderCard />
                    </View>

                </View>

                <View style={styles.sectionNoBg}>

                    <Text style={styles.sectionTitle}>
                        Preferences
                    </Text>

                    <PreferenceRow
                        icon="moon-outline"
                        title="Dark Mode"
                        subtitle="Dark theme enabled"
                        toggle
                        value={true}
                        onToggle={() => { }}
                    />

                    <PreferenceRow
                        icon="phone-portrait-outline"
                        title="Haptic Feedback"
                        subtitle="Feel interactions"
                        toggle
                        value={haptics}
                        onToggle={(value) => {
                            setHaptics(value);
                            saveHaptics(value);
                        }}
                    />

                    <PreferenceRow
                        icon="information-circle-outline"
                        title="About"
                        subtitle="Version and app information"
                        onPress={() => { }}
                    />

                </View>

            </ScrollView>

        </Screen>
    );
}

const styles = StyleSheet.create({

    container: {
        padding: 20,
        paddingBottom: 120,
    },

    profileSection: {
        marginTop: 50,
        marginBottom: 25,
    },

    reminderSection: {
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

    sectionNoBg: {
        marginBottom: 20,
    },

});