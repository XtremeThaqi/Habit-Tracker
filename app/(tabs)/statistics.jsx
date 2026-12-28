import { ScrollView, View } from "react-native";
import Screen from "../../src/components/Screen";
import PageState from "../../src/components/PageState";
import Heading from "../../src/components/Heading";
import Line from "../../src/components/Line";
import Text from "../../src/components/Text";
import { DayDots } from "../../src/components/Dots";
import { useParts } from "../../src/components/parts";
import { useHabits } from "../../src/context/HabitContext";
import { createStyles } from "../../src/utils/createStyles";
import { getBestStreak, getLastDays } from "../../src/utils/dates";

export default function Statistics() {
    const s = useStyles();
    const { PageTop, WeekChart } = useParts();
    const { habits, loading, loadError, retryLoading } = useHabits();
    const days = getLastDays(30);
    const best = Math.max(0, ...habits.map(getBestStreak));
    const total = habits.reduce((sum, habit) => sum + habit.total, 0);

    return (
        <Screen top={<PageTop title="Stats" command="stats" />}>
            {habits.length === 0 ? (
                <PageState
                    loading={loading}
                    error={loadError}
                    onRetry={retryLoading}
                    emptyText="Your stats will show here after you add a habit."
                />
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <WeekChart habits={habits} />

                    <Heading style={s.heading}>Last 30 days</Heading>
                    {habits.map((habit) => (
                        <View key={habit.id} style={s.habit}>
                            <Line />
                            <View style={s.habitTop}>
                                <Text style={s.name} numberOfLines={1}>{habit.name}</Text>
                                <Text style={s.percent}>{habit.completion_percentage}%</Text>
                            </View>
                            <DayDots habit={habit} days={days} />
                        </View>
                    ))}

                    <View style={s.totals}>
                        <Text style={s.total}>{best}<Text style={s.label}> best streak</Text></Text>
                        <Text style={s.total}>{total}<Text style={s.label}> check-offs</Text></Text>
                    </View>
                </ScrollView>
            )}
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, contentTop, tabSpace }) => ({
    content: {
        paddingHorizontal: 20,
        paddingTop: contentTop,
        paddingBottom: tabSpace
    },

    heading: {
        marginTop: 18,
    },

    habit: {
        height: 50,
        paddingTop: 8,
        gap: 5,
    },

    habitTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
    },

    name: {
        flex: 1,
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: sizes.name,
        lineHeight: 19,
    },

    percent: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.name,
        lineHeight: 19,
    },

    totals: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: 28,
        marginTop: 10,
    },

    total: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: sizes.number,
        letterSpacing: -1,
    },

    label: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
        letterSpacing: 0,
    },
}));
