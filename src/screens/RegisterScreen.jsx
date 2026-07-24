import {
    ScrollView,
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from "react-native";
import Screen from "../components/Screen";
import { useState } from "react";
import { router } from "expo-router";
import { colors } from "../theme";
import { useAuth } from "../context/AuthContext";

export default function RegisterScreen() {

    const { register } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (
            !name.trim() ||
            !email.trim() ||
            !password.trim() ||
            !confirmPassword.trim()
        ) {
            Alert.alert("Error", "Please fill in all fields.");
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match.");
            return;
        }

        try {
            setLoading(true);
            await register(
                name.trim(),
                email.trim(),
                password,
                confirmPassword
            );

            router.replace("/(tabs)");

        } catch (error) {

            Alert.alert(
                "Registration Failed",
                error?.response?.data?.message ||
                "Unable to create account."
            );

        } finally {

            setLoading(false);

        }

    };

    return (
        <Screen>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.container}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
            >

                <Text style={styles.title}>
                    Create Account
                </Text>

                <Text style={styles.subtitle}>
                    Start building better habits
                </Text>


                <TextInput
                    style={styles.input}
                    placeholder="Name"
                    placeholderTextColor="#777"
                    value={name}
                    onChangeText={setName}
                />


                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#777"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                />


                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#777"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />


                <TextInput
                    style={styles.input}
                    placeholder="Confirm Password"
                    placeholderTextColor="#777"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                />


                <Pressable
                    style={styles.button}
                    onPress={handleRegister}
                    disabled={loading}
                >

                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>
                            Register
                        </Text>
                    )}

                </Pressable>


                <Pressable
                    onPress={() => router.back()}
                >

                    <Text style={styles.link}>
                        Already have an account? Login
                    </Text>

                </Pressable>


            </ScrollView>

        </Screen>
    )
};

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 25,
        paddingVertical: 80,
    },

    title: {
        fontSize: 36,
        fontWeight: "bold",
        color: "#fff",
        textAlign: "center",
        marginBottom: 10,
    },

    subtitle: {
        textAlign: "center",
        color: "#999",
        marginBottom: 35,
        fontSize: 16,
    },

    input: {
        backgroundColor: "#1f2937",
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 14,
        color: "#fff",
        marginBottom: 15,
        fontSize: 16,
    },

    button: {
        backgroundColor: colors?.accent || "#2563eb",
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 10,
    },

    buttonText: {
        color: "#fff",
        fontSize: 17,
        fontWeight: "700",
    },

    link: {
        color: "#4ea1ff",
        textAlign: "center",
        marginTop: 25,
        fontSize: 15,
    },

});