import { useEffect, useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, View } from "react-native";
import Button from "./Button";
import Input from "./Input";
import Text from "./Text";
import { useParts } from "./parts";
import { createStyles } from "../utils/createStyles";
import { useWaking, WAKING_TEXT } from "../utils/useWaking";

// used by Log in and Create account.
// fields = [{ key, label, ...props of the input }], check returns an error text or nothing.
// second = { title, onPress }, one more button. children are under the buttons, extraHeight is how high both are
export default function AuthForm({
    command, title, text, fields, check, button, onSubmit, second, extraHeight, question, link, onLink, children,
}) {
    const s = useStyles();
    const { AuthPage } = useParts();
    const [values, setValues] = useState({});
    const [error, setError] = useState("");
    const [sending, setSending] = useState(null); // the title of the button that was pressed
    const waking = useWaking(!!sending);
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

    const send = async (title, request) => {
        if (isSending.current) return;
        isSending.current = true;
        setSending(title);
        setError("");
        try {
            await request();
        } catch (error) {
            console.log("Auth error:", error.response?.data || error.message);
            if (!error.response) setError("Can't connect. Check your internet.");
            else if (error.response.status === 429) setError("Too many tries. Wait a minute.");
            else setError(error.response.data?.message || "Something went wrong. Try again.");
        }
        isSending.current = false;
        setSending(null);
    };

    const submit = () => {
        const isEmpty = fields.some(({ key }) => !values[key]?.trim());
        const problem = isEmpty ? "Fill in all fields." : check?.(values);
        if (problem) setError(problem);
        else send(button, () => onSubmit(values));
    };

    return (
        <KeyboardAvoidingView behavior="padding" style={s.page}>
            <AuthPage ref={page} command={command} fieldCount={fields.length} extraHeight={extraHeight}>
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

                <Text style={[s.error, waking && s.waking]} accessibilityLiveRegion="polite">
                    {waking ? WAKING_TEXT : error}
                </Text>
                <Button title={button} onPress={submit} loading={sending === button} />
                {second && (
                    <Button
                        title={second.title}
                        outline
                        style={s.second}
                        onPress={() => send(second.title, second.onPress)}
                        loading={sending === second.title}
                    />
                )}
                {children}

                <View style={s.footer}>
                    <Text style={s.text}>
                        {question} <Text style={s.link} onPress={onLink} accessibilityRole="link">{link}</Text>
                    </Text>
                </View>
            </AuthPage>
        </KeyboardAvoidingView>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    page: {
        flex: 1,
        backgroundColor: colors.sheet,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: sizes.auth,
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

    waking: {
        color: colors.muted,
    },

    second: {
        marginTop: 16,
        borderWidth: 1,
        backgroundColor: "transparent",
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
