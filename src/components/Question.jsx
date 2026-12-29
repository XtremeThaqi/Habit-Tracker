import { useEffect, useState } from "react";
import { Modal, Pressable, View } from "react-native";
import Text from "./Text";
import { createStyles } from "../utils/createStyles";
import { setOpenQuestion } from "../utils/alert";

// the questions and messages in the browser, see utils/alert. A second one waits until the first is closed
export default function Question() {
    const s = useStyles();
    const [questions, setQuestions] = useState([]);
    const [question] = questions;

    useEffect(() => {
        setOpenQuestion((question) => setQuestions((prev) => [...prev, { ...question, id: Math.random() }]));
        return () => setOpenQuestion(null);
    }, []);

    if (!question) return null;

    const { id, title, text, buttons } = question;

    // a fast double tap presses only once
    const press = (button) => {
        setQuestions((prev) => prev.filter((other) => other.id !== id));
        button?.onPress?.();
    };

    // Escape and a tap next to it
    const cancel = () => press(buttons.find((button) => button.style === "cancel"));

    return (
        <Modal key={id} transparent visible animationType="none" onRequestClose={cancel}>
            <View style={s.page}>
                <Pressable style={s.overlay} onPress={cancel} tabIndex={-1} aria-hidden />
                <View style={s.window}>
                    <Text style={s.title}>{title}</Text>
                    {text && <Text style={s.text}>{text}</Text>}
                    <View style={s.buttons}>
                        {buttons.map((button) => (
                            <Pressable
                                key={button.text}
                                style={[s.button, s[button.style]]}
                                onPress={() => press(button)}
                                accessibilityRole="button"
                            >
                                <Text style={[s.buttonText, button.style === "cancel" && s.cancelText]}>{button.text}</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, radius, buttonRadius, card }) => ({
    page: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 28,
    },

    overlay: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.overlay,
        cursor: "auto",
    },

    window: {
        width: "100%",
        maxWidth: 380,
        padding: 20,
        ...card,
        borderRadius: radius && radius + 4,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.row + 2,
        lineHeight: 26,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.text,
        lineHeight: sizes.text + 6,
        marginTop: 4,
    },

    buttons: {
        flexDirection: "row",
        gap: 10,
        marginTop: 20,
    },

    button: {
        flex: 1,
        minHeight: 50,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 6,
        borderRadius: buttonRadius,
        backgroundColor: colors.done,
    },

    cancel: {
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: "transparent",
    },

    destructive: {
        backgroundColor: colors.danger,
    },

    buttonText: {
        color: colors.onDone,
        fontFamily: fonts.bold,
        fontSize: sizes.name + 1,
        textAlign: "center",
    },

    cancelText: {
        color: colors.text,
    },
}));
