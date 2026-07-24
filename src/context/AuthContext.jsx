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
            const savedToken = await getAuthToken();

            if (savedToken) {
                setToken(savedToken);
                const response = await api.get("/profile");
                setUser(response.data);
            }
        } catch {
            await logout();
        } finally {
            setLoading(false);
        }
    };

    const register = async (
        name,
        email,
        password,
        password_confirmation
    ) => {
        const response = await api.post("/register", {
            name,
            email,
            password,
            password_confirmation,
        });

        const {
            user,
            token
        } = response.data;

        await saveAuthToken(token);
        setToken(token);
        setUser(user);
        return response.data;
    };

    const login = async (
        email,
        password
    ) => {

        const response = await api.post("/login", {
            email,
            password,
        });

        const {
            user,
            token
        } = response.data;

        await saveAuthToken(token);
        setToken(token);
        setUser(user);
        return response.data;
    };

    const logout = async () => {
        try {

            if (token) {
                await api.post("/logout");
            }

        } catch { {/* ignoring logut API errors */ } }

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

export const useAuth = () =>
    useContext(AuthContext);