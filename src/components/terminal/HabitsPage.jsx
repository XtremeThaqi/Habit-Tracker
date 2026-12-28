import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import Prompt from "./Prompt";
import Weeks from "./Weeks";
import Line from "../Line";
import Screen from "../Screen";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { getShortToday, isCompletedOnDate, today } from "../../utils/dates";

export default function HabitsPage({ habits, children }) {
    const s = useStyles();
    const done = habits.filter((habit) => isCompletedOnDate(habit, today())).length;
    const open = habits.length - done;
    const tasks = open === 0 ? "All done" : `${open} ${open === 1 ? "task" : "tasks"} open`;

    return (
        <Screen top={<View style={s.prompt}><Prompt command="today" /></View>}>
            {habits.length === 0 ? children : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <View style={s.top}>
                        <Text style={s.number} allowFontScaling={false}>{done}/{habits.length}</Text>
                        <Text style={s.date}>{getShortToday()}{"\n"}{tasks}</Text>
                    </View>
                    {children}

                    <View style={s.weeks}>
                        <Line />
                        <Weeks habits={habits} title="Last 22 weeks, all habits" />
                    </View>
                    <Pressable
                        style={s.add}
                        onPress={() => router.push("/create")}
                        accessibilityRole="button"
                        accessibilityLabel="New habit"
                    >
                        <Prompt command="add" cursor />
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
        marginBottom: 18,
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

    add: {
        minHeight: 48,
        justifyContent: "center",
        marginTop: 8,
    },
}));
