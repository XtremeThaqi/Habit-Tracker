import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import Screen from "./Screen";
import Button from "./Button";
import Text from "./Text";
import { useParts } from "./parts";
import { useHabits } from "../context/HabitContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

// shown by Details, Edit and the timer when there is no habit with this id
export default function HabitMissing() {
    const { loading } = useHabits();
    const { colors } = useLook().look;
    const s = useStyles();
    const { PageTop } = useParts();

    return (
        <Screen top={<PageTop command="show" />}>
            <View style={s.center}>
                {loading ? (
                    <ActivityIndicator size="large" color={colors.muted} />
                ) : (
                    <>
                        <Text style={s.title}>Habit not found</Text>
                        <Button title="Back to Habits" onPress={() => router.dismissTo("/(tabs)")} />
                    </>
                )}
            </View>
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 24,
        marginBottom: 24,
    },
}));
