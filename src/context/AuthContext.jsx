import React, { createContext, useContext, useEffect, useState } from "react";
import api, { saveAuthToken, clearAuthToken, getAuthToken } from "../api/api";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [profileImage, setProfileImage] = useState(null);
    const [loading, setLoading] = useState(true);

    const userId = user?.data?.id || user?.id;

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        loadProfileImage();
    }, [user]);

    const loadProfileImage = async () => {
        try {
            if (!userId) {
                setProfileImage(null);
                return;
            }
            const saved = await AsyncStorage.getItem(`profileImage_${userId}`);

            setProfileImage(saved);
        }
        catch (error) {
            console.log("Profile image load error:", error);
        }
    };

    const updateProfileImage = async (image) => {
        try {
            if (!userId) return;

            await AsyncStorage.setItem(
                `profileImage_${userId}`,
                image
            );

            setProfileImage(image);
        } catch (error) {
            console.log("Profile image update error:", error);
        }
    };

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

    const register = async (name, email, password, password_confirmation) => {
        const response = await api.post("/register", { name, email, password, password_confirmation });
        const { user, token } = response.data;

        await saveAuthToken(token);
        setToken(token);
        setUser(user);

        return response.data;
    };

    const login = async (email, password) => {
        const response = await api.post("/login", { email, password });
        const { user, token } = response.data;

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
        } catch (error) {
            console.log("Logout API error:", error);
        }

        await clearAuthToken();
        setToken(null);
        setUser(null);
        setProfileImage(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user, token, loading,
                profileImage,
                updateProfileImage,
                register,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);