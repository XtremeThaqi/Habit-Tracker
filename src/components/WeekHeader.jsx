import { Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "./Text";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { countWeek } from "../utils/dates";
import { openPage } from "../utils/pages";
import { getYourWeek } from "../utils/week";

// over the chart in Stats, with the button that opens Your week
export default function WeekHeader({ week, habits }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { done, total } = countWeek(week);
    const yourWeek = getYourWeek(habits);

    return (
        <View style={s.header}>
            <Text style={s.title}>This week</Text>
            <Text style={s.sum}>{done} of {total} done</Text>
            {yourWeek && (
                <Pressable style={s.button} hitSlop={8} onPress={() => openPage("/week")} accessibilityRole="button">
                    <MaterialCommunityIcons name="play" size={18} color={colors.link} />
                    <Text style={s.link}>{yourWeek.title}</Text>
                </Pressable>
            )}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    header: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        marginBottom: 14,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.heading,
        fontSize: sizes.heading,
    },

    sum: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
    },

    // the margin keeps the header as high as without the button
    button: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginVertical: -10,
        paddingVertical: 10,
    },

    link: {
        color: colors.link,
        fontFamily: fonts.bold,
        fontSize: 15,
    },
}));
