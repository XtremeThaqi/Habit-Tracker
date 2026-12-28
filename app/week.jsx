import { useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Redirect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import PageState from "../src/components/PageState";
import Screen from "../src/components/Screen";
import StrongestHabit from "../src/components/week/StrongestHabit";
import WeekCount from "../src/components/week/WeekCount";
import WeekShare from "../src/components/week/WeekShare";
import { useHabits } from "../src/context/HabitContext";
import { useLook } from "../src/context/LookContext";
import { createStyles } from "../src/utils/createStyles";
import { goBack } from "../src/utils/pages";
import { getYourWeek } from "../src/utils/week";

export default function YourWeek() {
    const { habits, loading } = useHabits();
    const week = getYourWeek(habits);

    if (loading) return <Screen><PageState loading /></Screen>;
    if (!week) return <Redirect href="/(tabs)/statistics" />;
    return <Pages week={week} />;
}

function Pages({ week }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { top } = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const [page, setPage] = useState(0);
    const pages = week.done > 0 ? [WeekCount, StrongestHabit, WeekShare] : [WeekCount];
    const Page = pages[page];

    // the left third goes back
    const turn = (event) => {
        const step = event.nativeEvent.pageX < width / 3 ? -1 : 1;
        setPage((page) => Math.min(pages.length - 1, Math.max(0, page + step)));
    };

    return (
        <View style={s.screen}>
            <Pressable
                style={StyleSheet.absoluteFill}
                onPress={turn}
                accessibilityRole="button"
                accessibilityLabel="Next page"
            />
            <Page key={page} week={week} top={top} />

            <View style={[s.lines, { top: top + 11 }]}>
                {pages.map((_, i) => <View key={i} style={[s.line, i <= page && s.reached]} />)}
            </View>
            <Pressable
                style={[s.close, { top: top + 23 }]}
                onPress={goBack}
                accessibilityRole="button"
                accessibilityLabel="Close"
            >
                <MaterialCommunityIcons name="close" size={26} color={colors.text} />
            </Pressable>
        </View>
    );
}

const useStyles = createStyles(({ colors }) => ({
    screen: {
        flex: 1,
        overflow: "hidden",
        backgroundColor: colors.sheet,
    },

    lines: {
        position: "absolute",
        left: 20,
        right: 20,
        flexDirection: "row",
        gap: 6,
        pointerEvents: "none",
    },

    line: {
        flex: 1,
        height: 4,
        backgroundColor: colors.faint,
    },

    reached: {
        backgroundColor: colors.text,
    },

    close: {
        position: "absolute",
        right: 12,
        padding: 10,
    },
}));
