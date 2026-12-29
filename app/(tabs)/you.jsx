import { ScrollView, View } from "react-native";
import Screen from "../../src/components/Screen";
import ProfileCard from "../../src/components/ProfileCard";
import ReminderCard from "../../src/components/ReminderCard";
import Row from "../../src/components/Row";
import Heading from "../../src/components/Heading";
import LookPicker from "../../src/components/LookPicker";
import { useParts } from "../../src/components/parts";
import { useAuth } from "../../src/context/AuthContext";
import { createStyles } from "../../src/utils/createStyles";
import { canRemind, needsHomeScreen } from "../../src/utils/notifications";
import { openPage } from "../../src/utils/pages";

export default function You() {
    const s = useStyles();
    const { PageTop } = useParts();
    const { logout } = useAuth();

    return (
        <Screen top={<PageTop title="You" command="you" />}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                <ProfileCard onPress={() => openPage("/account")} />

                <Heading style={s.lookHeading}>Look</Heading>
                <LookPicker />

                <View style={s.cards}>
                    {(canRemind || needsHomeScreen) && <ReminderCard />}
                    <View style={s.card}>
                        <Row icon="shield-check-outline" title="Privacy" arrow onPress={() => openPage("/privacy")} />
                        <Row icon="logout" title="Log out" line onPress={logout} />
                    </View>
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

    cards: {
        gap: 12,
        marginTop: 24,
    },

    card,
}));
