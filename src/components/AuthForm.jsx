import { useEffect, useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "./Button";
import Input from "./Input";
import Screen from "./Screen";
import { createStyles } from "../utils/createStyles";

// used by Log in and Create account.
// fields = [{ key, label, ...props of the input }], check returns an error text or nothing
export default function AuthForm({ logoSize, top, title, text, fields, check, button, onSubmit, question, link, onLink }) {
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const [values, setValues] = useState({});
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);
    const isSending = useRef(false); // the state is too slow for a fast double press
    const page = useRef(null);
    const inputs = useRef({});
    const positions = useRef({});
    const focused = useRef(null);

    // the field goes to the top of the page, so the keyboard hides neither the field nor the button
    const showField = () => {
        if (focused.current) page.current?.scrollTo({ y: positions.current[focused.current] });
    };

    useEffect(() => {
        const listener = Keyboard.addListener("keyboardDidShow", showField);
        return () => listener.remove();
    }, []);

    const change = (key, value) => {
        setValues((prev) => ({ ...prev, [key]: value }));
        setError("");
    };

    const submit = async () => {
        if (isSending.current) return;
        const isEmpty = fields.some(({ key }) => !values[key]?.trim());
        const problem = isEmpty ? "Fill in all fields." : check?.(values);
        if (problem) {
            setError(problem);
            return;
        }

        isSending.current = true;
        setSending(true);
        setError("");
        try {
            await onSubmit(values);
        } catch (error) {
            console.log("Auth error:", error.response?.data || error.message);
            setError(
                error.response
                    ? error.response.data?.message || "Something went wrong. Try again."
                    : "Can't connect. Check your internet."
            );
        }
        isSending.current = false;
        setSending(false);
    };

    return (
        <KeyboardAvoidingView behavior="padding" style={s.page}>
            <Screen>
                <ScrollView
                    ref={page}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={[s.content, { paddingTop: top, paddingBottom: Math.max(bottom, 26) }]}
                >
                    <Text
                        style={[s.logo, { fontSize: logoSize, marginVertical: logoSize * -0.21 }]}
                        allowFontScaling={false}
                    >
                        h<Text style={s.slash}>/</Text>
                    </Text>
                    <Text style={s.title}>{title}</Text>
                    <Text style={s.text}>{text}</Text>

                    {fields.map(({ key, ...props }, i) => {
                        const next = fields[i + 1];
                        return (
                            <Input
                                key={key}
                                {...props}
                                ref={(input) => { inputs.current[key] = input; }}
                                value={values[key] || ""}
                                onChangeText={(value) => change(key, value)}
                                onLayout={(event) => { positions.current[key] = event.nativeEvent.layout.y; }}
                                onFocus={() => {
                                    focused.current = key;
                                    showField();
                                }}
                                returnKeyType={next ? "next" : "go"}
                                submitBehavior={next ? "submit" : "blurAndSubmit"}
                                onSubmitEditing={() => (next ? inputs.current[next.key].focus() : submit())}
                            />
                        );
                    })}

                    <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text>
                    <Button title={button} onPress={submit} loading={sending} />

                    <View style={s.footer}>
                        <Text style={s.text}>
                            {question} <Text style={s.link} onPress={onLink} accessibilityRole="link">{link}</Text>
                        </Text>
                    </View>
                </ScrollView>
            </Screen>
        </KeyboardAvoidingView>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    page: {
        flex: 1,
        backgroundColor: colors.bg,
    },

    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
    },

    logo: {
        color: colors.text,
        fontFamily: fonts.bold,
        letterSpacing: -9,
        marginLeft: -6,
        paddingRight: 10, // iOS cuts the slash without this
    },

    slash: {
        color: colors.accent,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 38,
        letterSpacing: -1.2,
        marginTop: 16,
        marginBottom: 2,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 22,
    },

    error: {
        color: colors.danger,
        fontFamily: fonts.semibold,
        fontSize: 14,
        lineHeight: 18,
        minHeight: 18, // the button stays where it is when an error comes
        marginVertical: 5,
    },

    footer: {
        flexGrow: 1,
        alignItems: "center",
        justifyContent: "flex-end",
        paddingTop: 24,
    },

    link: {
        color: colors.text,
        fontFamily: fonts.bold,
    },
}));
