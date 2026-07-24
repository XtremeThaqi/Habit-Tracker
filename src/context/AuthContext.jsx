import React, { createContext, useContext, useEffect, useState } from "react";
import api, { saveAuthToken, clearAuthToken, getAuthToken } from "../api/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            console.log("Checking auth...");

            const savedToken = await getAuthToken();

            console.log("Saved token:", savedToken);

            if (savedToken) {
                setToken(savedToken);

                const response = await api.get("/profile");

                console.log("Profile:", response.data);

                setUser(response.data);
            }

        } catch (error) {
            console.log(
                "Auth check error:",
                error.response?.data || error.message
            );

            await logout();

        } finally {
            console.log("Auth finished");
            setLoading(false);
        }
    };

    const register = async (name, email, password, password_confirmation) => {
        const response = await api.post("/register", {
            name,
            email,
            password,
            password_confirmation,
        });

        const { user, token } = response.data;
        await saveAuthToken(token);
        setToken(token);
        setUser(user);

        return response.data;
    };

    const login = async (email, password) => {
        try {
            const response = await api.post("/login", {
                email,
                password,
            });

            const { user, token } = response.data;
            await saveAuthToken(token);
            setToken(token);
            setUser(user);

            return response.data;
        } catch (error) {
            console.log("LOGIN ERROR:", error.response?.data || error.message);
            throw error;
        }
    };
    const logout = async () => {
        try {
            if (token) {
                await api.post("/logout");
            }
        } catch (error) {
            console.log("Logout error:", error.message);
        }

        await clearAuthToken();
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                register,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};