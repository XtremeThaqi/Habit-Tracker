import React, { useState } from "react";

import {
    ScrollView,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Keyboard,
    TouchableWithoutFeedback,
} from "react-native";

import Screen from "../components/Screen";
import { colors } from "../theme";
import { router } from "expo-router";
import { useAuth } from "../context/AuthContext";


export default function LoginScreen() {

    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);


    const handleLogin = async () => {

        if (!email.trim() || !password.trim()) {
            Alert.alert(
                "Error",
                "Please fill in all fields."
            );
            return;
        }


        try {

            setLoading(true);

            await login(
                email.trim(),
                password
            );

            router.replace("/(tabs)");

        } catch (error) {

            Alert.alert(
                "Login Failed",
                error?.response?.data?.message ||
                "Invalid email or password."
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <Screen>

            <TouchableWithoutFeedback
                onPress={Keyboard.dismiss}
            >

                <ScrollView

                    showsVerticalScrollIndicator={false}

                    contentContainerStyle={
                        styles.container
                    }

                    keyboardShouldPersistTaps="handled"

                >


                    <Text style={styles.title}>
                        Habit Tracker
                    </Text>


                    <Text style={styles.subtitle}>
                        Sign in to continue
                    </Text>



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



                    <Pressable

                        style={styles.button}

                        onPress={handleLogin}

                        disabled={loading}

                    >

                        {
                            loading ?

                                (
                                    <ActivityIndicator
                                        color="#fff"
                                    />
                                )

                                :

                                (

                                    <Text
                                        style={styles.buttonText}
                                    >
                                        Login
                                    </Text>

                                )
                        }

                    </Pressable>



                    <Pressable

                        onPress={() =>
                            router.push("/register")
                        }

                    >

                        <Text style={styles.link}>

                            Don't have an account? Register

                        </Text>

                    </Pressable>



                </ScrollView>

            </TouchableWithoutFeedback>


        </Screen>

    );

}



const styles = StyleSheet.create({

    container: {

        flexGrow: 1,

        justifyContent: "center",

        paddingHorizontal: 25,

        paddingVertical: 50,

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

        backgroundColor: colors.accent || "#2563eb",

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