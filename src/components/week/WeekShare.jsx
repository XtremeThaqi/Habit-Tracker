import { useRef } from "react";
import { View } from "react-native";
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import WeekCard from "./WeekCard";
import Button from "../Button";
import Text from "../Text";
import Up from "../Up";
import { useLook } from "../../context/LookContext";
import { showAlert } from "../../utils/alert";
import { createStyles } from "../../utils/createStyles";
import { getPart, useClock } from "../../utils/motion";
import { sharePicture } from "../../utils/picture";

const PICTURE = { width: 360, height: 570 };
const curve = Easing.bezierFn(0.2, 0.8, 0.3, 1.1);

// page 3
export default function WeekShare({ week, top }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const clock = useClock(1000, useReducedMotion());
    const picture = useRef(null);
    const isSharing = useRef(false); // a state is too slow for a fast double press

    const cardStyle = useAnimatedStyle(() => {
        const part = getPart(clock.value, 0, 600, curve);
        return {
            opacity: part,
            transform: [{ translateY: (1 - part) * 60 }, { rotate: `${interpolate(part, [0, 1], [-7, -2])}deg` }],
        };
    });

    const share = async () => {
        if (isSharing.current) return;
        isSharing.current = true;
        try {
            await sharePicture(picture.current, PICTURE);
        } catch (error) {
            console.log("Share error:", error.message);
            showAlert("Couldn't make the picture. Try again.");
        }
        isSharing.current = false;
    };

    return (
        <>
            <View style={s.page}>
                {/* the picture is a second card behind the page, because the phone only draws what is on the screen */}
                <View ref={picture} collapsable={false} style={s.picture} aria-hidden>
                    <WeekCard week={week} />
                    <Text style={s.app}>Habit</Text>
                </View>
                <View style={[s.page, s.cover]} />
                <Animated.View style={[s.card, { top: top + 77 }, cardStyle]}><WeekCard week={week} clock={clock} /></Animated.View>
            </View>

            <Up clock={clock} delay={300} style={[s.button, { bottom: Math.max(bottom, 26) }]}>
                <Button title="Share picture" icon="share-variant-outline" iconColor={colors.onDone} onPress={share} />
            </Up>
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    page: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        pointerEvents: "none", // the taps are for the page behind it
    },

    picture: {
        ...PICTURE,
        position: "absolute",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 36,
        paddingBottom: 22,
        backgroundColor: colors.sheet,
    },

    app: {
        color: colors.muted,
        fontFamily: fonts.chip,
        fontSize: 15,
    },

    cover: {
        backgroundColor: colors.sheet,
    },

    card: {
        position: "absolute",
        alignSelf: "center",
    },

    button: {
        position: "absolute",
        left: 20,
        right: 20,
    },
}));
