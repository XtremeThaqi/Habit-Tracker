import { useRef } from "react";
import { Animated, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createStyles } from "../../utils/createStyles";

// a page where the picture on top scrolls away together with the sheet.
// height = where the sheet starts, footer stays at the bottom
export default function ScrollPage({ ref, top, height, bottomSpace, footer, children }) {
    const s = useStyles();
    const insets = useSafeAreaInsets();
    const scrollY = useRef(new Animated.Value(0)).current;

    // behind the time and the battery, when the sheet arrives there
    const cover = scrollY.interpolate({
        inputRange: [height - insets.top - 10, height - insets.top + 10],
        outputRange: [0, 1],
        extrapolate: "clamp",
    });

    return (
        <View style={s.page}>
            <Animated.ScrollView
                ref={ref}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                scrollEventThrottle={16}
                onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
                contentContainerStyle={[s.content, { paddingBottom: bottomSpace }]}
            >
                <View style={[s.top, { height }]}>
                    <View style={s.background} />
                    {top}
                    <View style={[s.corners, { top: height }]} />
                </View>
                {children}
            </Animated.ScrollView>
            <Animated.View style={[s.cover, { height: insets.top, opacity: cover }]} />
            {footer}
        </View>
    );
}

const useStyles = createStyles(({ colors, sheetRadius }) => ({
    page: {
        flex: 1,
        backgroundColor: colors.sheet,
    },

    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
    },

    top: {
        marginHorizontal: -20,
    },

    // also over the page, for when the user pulls it down
    background: {
        position: "absolute",
        top: -600,
        bottom: -sheetRadius,
        left: 0,
        right: 0,
        backgroundColor: colors.bg,
    },

    corners: {
        position: "absolute",
        left: 0,
        right: 0,
        height: sheetRadius + 1,
        borderTopLeftRadius: sheetRadius,
        borderTopRightRadius: sheetRadius,
        backgroundColor: colors.sheet,
    },

    cover: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.sheet,
    },
}));
