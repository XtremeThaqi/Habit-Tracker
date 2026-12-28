import { View, useWindowDimensions } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import FocusFrame from "../FocusFrame";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { isPlanned } from "../../utils/dates";

// orange fills the page from the bottom
export default function Focus({ habit, time, fill, ...actions }) {
    const s = useStyles();
    const { width, height } = useWindowDimensions();
    const size = (time.length > 5 ? 92 : 108) * Math.min(1, width / 390); // "120:00"
    const day = Math.max(1, habit.streak + (isPlanned(habit) ? 1 : 0));
    const fillStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: fill.value }] }));

    return (
        <FocusFrame title={habit.name} {...actions}>
            <Animated.View style={[s.fill, fillStyle]} />
            <View style={[s.content, { top: height * 0.296 }]}>
                <Text style={[s.time, { fontSize: size, lineHeight: size * 1.1, letterSpacing: size * -0.05 }]} allowFontScaling={false}>
                    {time}
                </Text>
                <Text style={s.text} numberOfLines={4}>Day {day} of {habit.name}.{"\n"}Put the phone down.</Text>
            </View>
        </FocusFrame>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    fill: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.accent,
        transformOrigin: "bottom",
    },

    content: {
        position: "absolute",
        left: 14,
        right: 20,
        gap: 8,
    },

    time: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontVariant: ["tabular-nums"],
    },

    text: {
        paddingLeft: 8,
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 22,
        lineHeight: 30,
    },
}));
