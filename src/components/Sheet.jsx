import { useRef } from "react";
import { Animated, Modal, Pressable } from "react-native";
import { createStyles } from "../utils/createStyles";

const START = 380; // under the screen, a bit more than the height of the sheet

// comes up from the bottom. The Modal itself doesn't move, so the dark part covers the whole page from the start.
// children is a function that gets close
export default function Sheet({ onClose, style, children }) {
    const s = useStyles();
    const fade = useRef(new Animated.Value(0)).current;
    const slide = useRef(new Animated.Value(START)).current;

    const animate = (opacity, y, onEnd) => {
        Animated.parallel([
            Animated.timing(fade, { toValue: opacity, duration: 150, useNativeDriver: true }),
            Animated.timing(slide, { toValue: y, duration: 250, useNativeDriver: true }),
        ]).start(({ finished }) => finished && onEnd?.());
    };

    const open = () => animate(1, 0);
    const close = () => animate(0, START, onClose);

    return (
        <Modal animationType="none" transparent visible onShow={open} onRequestClose={close}>
            <Animated.View style={[s.overlay, { opacity: fade }]}>
                <Pressable style={s.touch} onPress={close} accessibilityRole="button" accessibilityLabel="Cancel" />
            </Animated.View>
            <Animated.View style={[s.sheet, style, { transform: [{ translateY: slide }] }]}>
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
