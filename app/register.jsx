import { router } from "expo-router";
import AuthForm from "../src/components/AuthForm";
import { useAuth } from "../src/context/AuthContext";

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

    return (
        <AuthForm
            logoSize={96}
            top={16}
            title="Create account"
            text="Start with one small habit."
            fields={fields}
            check={checkPassword}
            button="Create account"
            onSubmit={({ name, email, password }) => register(name.trim(), email.trim(), password)}
            question="Already have an account?"
            link="Log in"
            onLink={() => router.dismissTo("/login")}
        />
    );
}
