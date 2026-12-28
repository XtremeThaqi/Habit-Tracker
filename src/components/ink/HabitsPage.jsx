import { ScrollView, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import RoundButton from "../RoundButton";
import Screen from "../Screen";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { getTodayLabel, isCompletedOnDate, today } from "../../utils/dates";

const numbers = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const sizes = { 3: 148, 4: 112, 5: 92 }; // "3/5", "3/12" and "10/12"

// the big number of today
function Today({ habits }) {
    const s = useStyles();
    const { width } = useWindowDimensions();
    const left = habits.filter((habit) => !isCompletedOnDate(habit, today()));
    const done = habits.length - left.length;

    const size = (sizes[`${done}/${habits.length}`.length] || 72) * Math.min(1, width / 390);
    const big = {
        fontSize: size,
        letterSpacing: size * -0.068,
        marginLeft: size * -0.054,
        marginVertical: size * -0.165,
        paddingRight: size * 0.06, // iOS cuts the last number without this
    };

    let title = `${numbers[left.length] || left.length} left.`;
    let text = "Keep going.";
    if (left.length === 1) text = `${left[0].name}.`;
    if (left.length === 0) {
        title = "All done.";
        text = "See you tomorrow.";
    }

    return (
        <View style={s.row}>
            <Text style={[s.big, big]} allowFontScaling={false}>
                {done}<Text style={s.slash}>/</Text>{habits.length}
            </Text>
            <View style={s.side}>
                <Text style={s.text}>{title}</Text>
                <Text style={s.text} numberOfLines={2}>{text}</Text>
            </View>
        </View>
    );
}

// children = the rows, or what shows when there are no habits
export default function HabitsPage({ habits, children }) {
    const s = useStyles();

    return (
        <Screen>
            <View style={s.header}>
                <Text style={s.date}>{getTodayLabel()}</Text>
                <RoundButton icon="plus" label="New habit" dark onPress={() => router.push("/create")} />
            </View>

            {habits.length === 0 ? children : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    <Today habits={habits} />
                    {children}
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
        marginBottom: 18,
    },

    big: {
        color: colors.text,
        fontFamily: fonts.bold,
    },

    slash: {
        color: colors.accent,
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
