import { router } from "expo-router";
import AuthForm from "../src/components/AuthForm";
import Text from "../src/components/Text";
import { useAuth } from "../src/context/AuthContext";
import { createStyles } from "../src/utils/createStyles";
import { openPage } from "../src/utils/pages";

const fields = [
    {
        key: "name",
        label: "Name",
        placeholder: "Name",
        autoComplete: "name",
        textContentType: "name",
    },
    {
        key: "email",
        label: "Email",
        placeholder: "Email",
        keyboardType: "email-address",
        autoCapitalize: "none",
        autoComplete: "email",
        textContentType: "username", // so the iPhone saves it with the password
    },
    {
        key: "password",
        label: "Password",
        placeholder: "At least 8 characters",
        password: true,
        autoCapitalize: "none",
        autoComplete: "new-password",
        textContentType: "newPassword",
    },
];

const checkPassword = ({ password }) =>
    password.length < 8 ? "The password needs at least 8 characters." : null;

export default function Register() {
    const { register } = useAuth();
    const s = useStyles();

    return (
        <AuthForm
            command="register"
            title="Create account"
            text="Start with one small habit."
            fields={fields}
            check={checkPassword}
            button="Create account"
            onSubmit={({ name, email, password }) => register(name.trim(), email.trim(), password)}
            extraHeight={54}
            question="Already have an account?"
            link="Log in"
            onLink={() => router.dismissTo("/login")}
        >
            <Text style={s.privacy}>
                By creating an account you accept the{" "}
                <Text style={s.link} onPress={() => openPage("/privacy")} accessibilityRole="link">privacy policy</Text>.
            </Text>
        </AuthForm>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    privacy: {
        alignSelf: "center",
        maxWidth: 235,
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.small,
        lineHeight: 20,
        textAlign: "center",
        marginTop: 14,
    },

    link: {
        color: colors.text,
        fontFamily: fonts.bold,
    },
}));
