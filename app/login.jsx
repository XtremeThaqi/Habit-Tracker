import AuthForm from "../src/components/AuthForm";
import { useAuth } from "../src/context/AuthContext";
import { openPage } from "../src/utils/pages";

const fields = [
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
        placeholder: "Password",
        password: true,
        autoCapitalize: "none",
        autoComplete: "current-password",
        textContentType: "password",
    },
];

export default function Login() {
    const { login, startDemo } = useAuth();

    return (
        <AuthForm
            command="login"
            title="Welcome back"
            text="Log in to see your habits."
            fields={fields}
            button="Log in"
            onSubmit={({ email, password }) => login(email.trim(), password)}
            second={{ title: "Try it without an account", onPress: startDemo }}
            extraHeight={74}
            question="New here?"
            link="Create an account"
            onLink={() => openPage("/register")}
        />
    );
}
