import { useRef } from "react";
import { KeyboardAvoidingView, View } from "react-native";
import Fields from "./Fields";
import Text from "./Text";
import { useParts } from "./parts";
import { createStyles } from "../utils/createStyles";

// used by Log in and Create account.
// fields, check, button, onSubmit and second go to Fields. children are under the buttons, extraHeight is how high
// both are
export default function AuthForm({
    command, title, text, fields, extraHeight, question, link, onLink, children, ...props
}) {
    const s = useStyles();
    const { AuthPage } = useParts();
    const page = useRef(null);

    return (
        <KeyboardAvoidingView behavior="padding" style={s.page}>
            <AuthPage ref={page} command={command} fieldCount={fields.length} extraHeight={extraHeight}>
                <Text style={s.title}>{title}</Text>
                <Text style={s.text}>{text}</Text>

                <Fields page={page} fields={fields} {...props} />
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
