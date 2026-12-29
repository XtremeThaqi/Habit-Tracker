import { useEffect, useRef, useState } from "react";
import { Keyboard } from "react-native";
import Button from "./Button";
import Input from "./Input";
import Text from "./Text";
import { createStyles } from "../utils/createStyles";
import { getErrorText } from "../utils/errors";
import { useWaking, WAKING_TEXT } from "../utils/useWaking";

// the fields, the error and the button of Log in, Create account and Change password.
// fields = [{ key, label, ...props of the input }], check returns an error text or nothing.
// second = { title, onPress }, one more button. page is the ref of the ScrollView, the fields must be directly in it.
// after onSubmit the page has to close, the button stays off
export default function Fields({ page, fields, check, button, onSubmit, second }) {
    const s = useStyles();
    const [values, setValues] = useState({});
    const [error, setError] = useState("");
    const [sending, setSending] = useState(null); // the title of the button that was pressed
    const waking = useWaking(!!sending);
    const isSending = useRef(false); // the state is too slow for a fast double press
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
            setError(getErrorText(error));
            isSending.current = false;
            setSending(null);
        }
    };

    const submit = () => {
        const isEmpty = fields.some(({ key }) => !values[key]?.trim());
        const problem = isEmpty ? "Fill in all fields." : check?.(values);
        if (problem) setError(problem);
        else send(button, () => onSubmit(values));
    };

    return (
        <>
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
        </>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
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
}));
