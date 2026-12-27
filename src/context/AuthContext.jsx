import { createContext, useContext, useEffect, useState } from "react";
import api, { saveAuthToken, clearAuthToken, getAuthToken } from "../api/api";
import { cancelAllReminders } from "../utils/notifications";
import { Alert } from "react-native";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    const normalizeUser = (response) => {
        if (!response) return null;
        return response.data?.data ?? response.data ?? response;
    };

    const clearSession = async () => {
        await clearAuthToken();
        await cancelAllReminders();
        setToken(null);
        setUser(null);
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const savedToken = await getAuthToken();
            if (!savedToken) {
                setLoading(false);
                return;
            }
            setToken(savedToken);
            await loadProfile();
        } catch (error) {
            console.log("Auth restore error:", error.message);
        } finally {
            setLoading(false);
        }
    };

    const loadProfile = async () => {
        try {
            const response = await api.get("/profile");
            setUser(normalizeUser(response));
        } catch (error) {
            console.log("Profile error:", error.response?.data || error.message);
            // only log out when the server refuses the token, not when it is offline
            if (error.response?.status === 401) {
                await clearSession();
            }
        }
    };

    const register = async (name, email, password, password_confirmation) => {
        const response = await api.post("/register", {
            name,
            email,
            password,
            password_confirmation,
        });
        const userData = normalizeUser(response.data.user);
        const authToken = response.data.token;
        await saveAuthToken(authToken);
        setToken(authToken);
        setUser(userData);
        return response.data;
    };

    const login = async (email, password) => {
        const response = await api.post("/login", { email, password });
        const userData = normalizeUser(response.data.user);
        const authToken = response.data.token;
        await saveAuthToken(authToken);
        setToken(authToken);
        setUser(userData);
        return response.data;
    };

    const updateAvatar = async (image) => {
        try {
            const formData = new FormData();
            formData.append("avatar", {
                uri: image.uri,
                name: image.fileName || "avatar.jpg",
                type: image.mimeType || "image/jpeg",
            });
            const response = await api.post("/profile/avatar", formData, {
                headers: { "Content-Type": "multipart/form-data" },
                timeout: 60000,
            });
            const updatedUser = response.data.data;
            setUser(updatedUser);
            return updatedUser;
        } catch (error) {
            console.log("Avatar upload error:", error.response?.data || error.message);
        }
    };

    const deleteAccount = async () => {
        try {
            await api.delete("/profile");
            await clearSession();

            Alert.alert("Account Deleted", "Your account has been permanently removed.");

        } catch (error) {
            console.log("Delete account error:", error.response?.data || error.message);
            Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to delete account. Please try again later."
            );
        }
    };

    const logout = () => {
        Alert.alert("Log out", "Are you sure you want to log out?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Log out",
                style: "destructive",
                onPress: async () => {
                    try {
                        await api.post("/logout");
                    } catch (error) {
                        console.log("Logout API error:", error.response?.data || error.message);
                    }
                    await clearSession();
                },
            },
        ]);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                loadProfile,
                register,
                login,
                logout,
                updateAvatar,
                deleteAccount,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);