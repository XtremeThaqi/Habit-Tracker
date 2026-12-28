import { ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import Screen from "../../src/components/Screen";
import RoundButton from "../../src/components/RoundButton";
import HabitsTop from "../../src/components/HabitsTop";
import HabitRow from "../../src/components/HabitRow";
import PageState from "../../src/components/PageState";
import { useHabits } from "../../src/context/HabitContext";
import { createStyles } from "../../src/utils/createStyles";
import { getTodayLabel } from "../../src/utils/dates";

export default function Habits() {
    const s = useStyles();
    const { habits, loading, loadError, retryLoading } = useHabits();

    return (
        <Screen>
            <View style={s.header}>
                <Text style={s.date}>{getTodayLabel()}</Text>
                <RoundButton icon="plus" label="New habit" dark onPress={() => router.push("/create")} />
            </View>

            {habits.length === 0 ? (
                <PageState
                    loading={loading}
                    error={loadError}
                    onRetry={retryLoading}
                    emptyText="Start your journey by creating your first habit."
                />
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <HabitsTop habits={habits} />
                    {habits.map((habit) => (
                        <HabitRow key={habit.id} habit={habit} />
                    ))}
                </ScrollView>
            )}
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 10,
    },

    date: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 17,
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: 110, // space for the floating tab bar
    },
}));
