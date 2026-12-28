import { useEffect, useRef } from "react";
import { Animated, Easing, Keyboard, Modal, Platform, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createStyles } from "../utils/createStyles";

const START = 380; // under the screen, a bit more than the height of the sheet

// comes up from the bottom. The Modal itself doesn't move, so the dark part covers the whole page from the start.
// children is a function that gets close. With field, the ref of a text field, the keyboard opens together with the
// sheet and stays under it
export default function Sheet({ onClose, field, style, children }) {
    const s = useStyles();
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(START)).current;
    const lift = useRef(new Animated.Value(0)).current; // as high as the keyboard
    const isOpen = useRef(false);
    const { bottom } = useSafeAreaInsets();

    useEffect(() => {
        if (!field) return;
        const moveTo = (y, duration) =>
            Animated.timing(lift, {
                toValue: y,
                duration: duration || 250,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }).start();

        // the iPhone says it before the keyboard moves, Android only after
        const when = Platform.OS === "ios" ? "Will" : "Did";
        const listeners = [
            // the keyboard also covers the space at the bottom of the phone
            Keyboard.addListener(`keyboard${when}Show`, ({ duration, endCoordinates }) =>
                moveTo(Math.min(0, bottom - endCoordinates.height), duration)),
            Keyboard.addListener(`keyboard${when}Hide`, ({ duration }) => moveTo(0, duration)),
        ];
        return () => listeners.forEach((listener) => listener.remove());
    }, []);

    const animate = (opacity, y, onEnd) => {
        Animated.parallel([
            Animated.timing(fade, { toValue: opacity, duration: 150, useNativeDriver: true }),
            Animated.timing(slide, { toValue: y, duration: 250, useNativeDriver: true }),
        ]).start(({ finished }) => finished && onEnd?.());
    };

    const open = () => {
        animate(1, 0, () => { isOpen.current = true; });
        field?.current?.focus();
    };

    const close = () => {
        animate(0, START, onClose);
        field?.current?.blur();
    };

    // the second tap of a fast double tap would close it at once
    const cancel = () => isOpen.current && close();

    return (
        <Modal animationType="none" transparent visible onShow={open} onRequestClose={close}>
            <Animated.View style={[s.overlay, { opacity: fade }]}>
                <Pressable style={s.touch} onPress={cancel} accessibilityRole="button" accessibilityLabel="Cancel" />
            </Animated.View>
            <Animated.View style={[s.sheet, style, { transform: [{ translateY: slide }, { translateY: lift }] }]}>
                {children(close)}
            </Animated.View>
        </Modal>
    );
}

const useStyles = createStyles(({ colors }) => ({
    overlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.overlay,
    },

    touch: {
        flex: 1,
    },

    sheet: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
    },
}));
