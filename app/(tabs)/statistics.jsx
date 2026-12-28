import { useEffect, useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useIsFocused } from "expo-router";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";
import Screen from "../../src/components/Screen";
import PageState from "../../src/components/PageState";
import Heading from "../../src/components/Heading";
import Line from "../../src/components/Line";
import Text from "../../src/components/Text";
import CountUp from "../../src/components/CountUp";
import { DayDots } from "../../src/components/Dots";
import { useParts } from "../../src/components/parts";
import { useHabits } from "../../src/context/HabitContext";
import { useLook } from "../../src/context/LookContext";
import { createStyles } from "../../src/utils/createStyles";
import { getBestStreak, getLastDays } from "../../src/utils/dates";
import { getDone } from "../../src/utils/goals";
import { withComma } from "../../src/utils/numbers";

const SPACE = 8; // at the right of an amount
const LABEL = 15; // font size of the text next to a big number

// "232 glasses" with the name under it. A text that is too long for half of the page gets smaller letters
function Amount({ name, done, grow }) {
    const { sizes } = useLook().look;
    const s = useStyles();
    const { width } = useWindowDimensions();
    const [textWidth, setTextWidth] = useState(0);
    const room = (width - 40) / 2 - SPACE - 2; // 2 free, or the end can become "..."
    const scale = textWidth > room ? room / textWidth : 1;

    return (
        <View style={s.amount}>
            {/* it can't be seen, it only says how wide the text is */}
            <View style={s.hidden} aria-hidden>
                <Text style={s.total} onLayout={(event) => setTextWidth(Math.ceil(event.nativeEvent.layout.width))}>
                    {withComma(done.count)}<Text style={s.label}> {done.unit}</Text>
                </Text>
            </View>
            <Text style={[s.total, s.amountText, { fontSize: sizes.number * scale }]} numberOfLines={1}>
                <CountUp value={done.count} grow={grow} />
                <Text style={[s.label, { fontSize: LABEL * scale }]}> {done.unit}</Text>
            </Text>
            <Text style={s.amountName} numberOfLines={1}>{name}</Text>
        </View>
    );
}

export default function Statistics() {
    const s = useStyles();
    const { PageTop, WeekChart } = useParts();
    const { habits, loading, loadError, retryLoading } = useHabits();
    const days = getLastDays(30);
    const amounts = habits.map((habit) => ({ habit, done: getDone(habit, days) })).filter(({ done }) => done);
    const best = Math.max(0, ...habits.map(getBestStreak));
    const total = habits.reduce((sum, habit) => sum + habit.total, 0);

    // the chart and the numbers grow each time the tab is opened
    const isOpen = useIsFocused() && habits.length > 0;
    const grow = useSharedValue(0);

    useEffect(() => {
        grow.value = isOpen ? withTiming(1, { duration: 600, easing: Easing.linear }) : 0;
    }, [isOpen]);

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
                    <WeekChart habits={habits} grow={grow} />

                    <Heading style={s.heading}>Last 30 days</Heading>
                    <View style={s.amounts}>
                        {amounts.map(({ habit, done }) => (
                            <Amount key={habit.id} name={habit.name} done={done} grow={grow} />
                        ))}
                    </View>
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
                        <Text style={s.total}><CountUp value={best} grow={grow} /><Text style={s.label}> best streak</Text></Text>
                        <Text style={s.total}><CountUp value={total} grow={grow} /><Text style={s.label}> check-offs</Text></Text>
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

    amounts: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "flex-end", // the names are on one line
    },

    amount: {
        width: "50%",
        paddingRight: SPACE,
        paddingBottom: 14,
        overflow: "hidden",
    },

    amountText: {
        lineHeight: 38,
    },

    amountName: {
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: sizes.name,
        lineHeight: 19,
    },

    hidden: {
        position: "absolute",
        width: 1000,
        alignItems: "flex-start",
        opacity: 0,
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
        fontSize: LABEL,
        letterSpacing: 0,
    },
}));
