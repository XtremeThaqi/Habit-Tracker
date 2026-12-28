import { router } from "expo-router";
import AuthForm from "../src/components/AuthForm";
import { useAuth } from "../src/context/AuthContext";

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
    const { login } = useAuth();

    return (
        <AuthForm
            logoSize={128}
            top={40}
            title="Welcome back"
            text="Log in to see your habits."
            fields={fields}
            button="Log in"
            onSubmit={({ email, password }) => login(email.trim(), password)}
            question="New here?"
            link="Create an account"
            onLink={() => router.push("/register")}
        />
    );
}
