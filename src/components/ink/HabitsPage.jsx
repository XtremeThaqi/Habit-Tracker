import { ScrollView, View, useWindowDimensions } from "react-native";
import BigNumber from "./BigNumber";
import RestRow from "../RestRow";
import RoundButton from "../RoundButton";
import Screen from "../Screen";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { getTodayLabel, isCompletedOnDate, isPlanned, today } from "../../utils/dates";
import { openPage } from "../../utils/pages";

const numbers = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const sizes = { 3: 148, 4: 112, 5: 92 }; // "3/5", "3/12" and "10/12"

// the big number of today. habits = the planned ones
function Today({ habits }) {
    const s = useStyles();
    const { width } = useWindowDimensions();
    const left = habits.filter((habit) => !isCompletedOnDate(habit, today()));
    const done = habits.length - left.length;

    if (habits.length === 0) {
        const size = 98 * Math.min(1, width / 390);
        return <Text style={[s.dayOff, { fontSize: size, letterSpacing: size * -0.065 }]} allowFontScaling={false}>Day off</Text>;
    }

    const size = (sizes[`${done}/${habits.length}`.length] || 72) * Math.min(1, width / 390);

    let title = `${numbers[left.length] || left.length} left.`;
    let text = "Keep going.";
    if (left.length === 1) text = `${left[0].name}.`;
    if (left.length === 0) {
        title = "All done.";
        text = "See you tomorrow.";
    }

    return (
        <View style={s.row}>
            <BigNumber done={done} count={habits.length} size={size} />
            <View style={s.side}>
                <Text style={s.text}>{title}</Text>
                <Text style={s.text} numberOfLines={2}>{text}</Text>
            </View>
        </View>
    );
}

// children = the rows of today, or what shows when there are no habits
export default function HabitsPage({ habits, children }) {
    const s = useStyles();
    const planned = habits.filter((habit) => isPlanned(habit));
    const resting = habits.filter((habit) => !isPlanned(habit));

    return (
        <Screen>
            <View style={s.header}>
                <Text style={s.date}>{getTodayLabel()}</Text>
                <RoundButton icon="plus" label="New habit" dark onPress={() => openPage("/create")} />
            </View>

            {habits.length === 0 ? children : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <Today habits={planned} />
                    {children}
                    {resting.length > 0 && (
                        <View style={s.resting}>
                            {resting.map((habit) => <RestRow key={habit.id} habit={habit} />)}
                        </View>
                    )}
                </ScrollView>
            )}
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts, tabSpace }) => ({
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
        paddingBottom: tabSpace,
    },

    row: {
        flexDirection: "row",
        alignItems: "flex-end",
        marginTop: 6,
        marginBottom: 12,
    },

    dayOff: {
        color: colors.text,
        fontFamily: fonts.bold,
        marginTop: 6,
        marginBottom: 12,
        marginLeft: -4,
    },

    resting: {
        borderTopWidth: 1,
        borderTopColor: colors.line,
    },

    side: {
        flex: 1,
        paddingBottom: 14,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 21,
        textAlign: "right",
    },
}));
