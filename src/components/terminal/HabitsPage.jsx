import { Children, useLayoutEffect } from "react";
import { Pressable, ScrollView, View } from "react-native";
import CommandLine from "./CommandLine";
import Prompt from "./Prompt";
import RestRow from "./RestRow";
import useTicks from "./useTicks";
import Weeks from "./Weeks";
import Line from "../Line";
import Screen from "../Screen";
import Text from "../Text";
import { useOnCheck } from "../../context/HabitContext";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getShortToday, isCompletedOnDate, isPlanned, today } from "../../utils/dates";
import { openPage } from "../../utils/pages";

// "3/5". The first number changes a few times before it stops
function BigNumber({ done, count }) {
    const s = useStyles();
    const [tick, play] = useTicks(55);
    const shown = tick === Infinity ? done : Math.floor(Math.random() * (count + 1));

    useOnCheck((check) => {
        if (check.done) play(6);
    });

    return <Text style={s.number} allowFontScaling={false}>{shown}/{count}</Text>;
}

export default function HabitsPage({ habits, children }) {
    const s = useStyles();
    const { opening, setOpening } = useLook();
    const [printed, print] = useTicks(90); // the rows after the boot
    const planned = habits.filter((habit) => isPlanned(habit));
    const resting = habits.filter((habit) => !isPlanned(habit));
    const done = planned.filter((habit) => isCompletedOnDate(habit, today())).length;
    const open = planned.length - done;
    let tasks = `${open} ${open === 1 ? "task" : "tasks"} open`;
    if (open === 0) tasks = "All done";
    if (planned.length === 0) tasks = "Nothing planned";

    useLayoutEffect(() => {
        if (opening !== "rows") return;
        print(planned.length);
        setOpening(null);
    }, [opening]);

    return (
        <Screen top={<View style={s.prompt}><Prompt command="today" /></View>}>
            {habits.length === 0 ? children : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <View style={s.top}>
                        <BigNumber done={done} count={planned.length} />
                        <Text style={s.date}>{getShortToday()}{"\n"}{tasks}</Text>
                    </View>
                    {Children.map(children, (row, i) => (
                        <View style={{ opacity: i <= printed ? 1 : 0 }}>{row}</View>
                    ))}

                    {resting.length > 0 && (
                        <View>
                            <Line />
                            {resting.map((habit) => <RestRow key={habit.id} habit={habit} />)}
                        </View>
                    )}

                    <View style={[s.weeks, resting.length > 0 && s.weeksAfterRest]}>
                        {resting.length === 0 && <Line />}
                        <Weeks habits={habits} title="Last 22 weeks, all habits" />
                    </View>
                    <Pressable
                        style={s.add}
                        onPress={() => openPage("/create")}
                        accessibilityRole="button"
                        accessibilityLabel="New habit"
                    >
                        <CommandLine />
                    </Pressable>
                </ScrollView>
            )}
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts, tabSpace }) => ({
    prompt: {
        paddingTop: 9,
        paddingBottom: 6,
        paddingHorizontal: 20,
    },

    content: {
        paddingHorizontal: 20,
        paddingBottom: tabSpace,
    },

    top: {
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
        marginTop: 8,
        marginBottom: 14,
    },

    number: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 60,
        lineHeight: 66,
        letterSpacing: -3,
        marginVertical: -4,
        paddingRight: 3,
    },

    date: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 21,
        textAlign: "right",
    },

    weeks: {
        marginTop: 12,
        paddingTop: 15,
    },

    // the comments are already a space between the rows and the weeks
    weeksAfterRest: {
        marginTop: 0,
        paddingTop: 4,
    },

    add: {
        minHeight: 48,
        justifyContent: "center",
        marginTop: 8,
    },
}));
