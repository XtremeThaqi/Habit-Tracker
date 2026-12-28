import { createContext, useContext, useEffect, useState } from "react";
import api, { saveAuthToken, clearAuthToken, getAuthToken } from "../api/api";
import { useLook } from "./LookContext";
import { cancelAllReminders } from "../utils/notifications";
import { getLoginOpening } from "../utils/opening";
import { Alert } from "react-native";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const { setOpening } = useLook();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true); // until the saved token is read
    const [profileLoading, setProfileLoading] = useState(true); // until the server answered at the start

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

    // the server doesn't know this login anymore, for example when the account was deleted on another phone.
    // the answer can also belong to an older login
    useEffect(() => {
        const interceptor = api.interceptors.response.use(null, async (error) => {
            if (error.response?.status === 401) {
                const sent = error.config.headers.Authorization;
                if (sent === `Bearer ${await getAuthToken()}`) await clearSession();
            }
            throw error;
        });
        return () => api.interceptors.response.eject(interceptor);
    }, []);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        let savedToken = null;
        try {
            savedToken = await getAuthToken();
        } catch (error) {
            console.log("Auth restore error:", error.message);
        }
        setToken(savedToken);
        setLoading(false); // now the habits load too
        if (savedToken) await loadProfile();
        setProfileLoading(false);
    };

    const loadProfile = async () => {
        try {
            const response = await api.get("/profile");
            setUser(normalizeUser(response));
        } catch (error) {
            console.log("Profile error:", error.response?.data || error.message);
        }
    };

    // the opening and the token change together, so Habits can't be seen before it
    const openSession = async (response) => {
        await saveAuthToken(response.data.token);
        setOpening(await getLoginOpening());
        setToken(response.data.token);
        setUser(normalizeUser(response.data.user));
    };

    const register = async (name, email, password) => {
        const values = { name, email, password, password_confirmation: password };
        await openSession(await api.post("/register", values));
    };

    const login = async (email, password) => {
        await openSession(await api.post("/login", { email, password }));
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
            setUser(response.data.data);
        } catch (error) {
            console.log("Avatar upload error:", error.response?.data || error.message);
            Alert.alert("Couldn't change the picture. Try again.");
        }
    };

    const deleteAccount = async () => {
        try {
            await api.delete("/profile");
            await clearSession();
            Alert.alert("Account Deleted", "Your account has been permanently removed.");
        } catch (error) {
            console.log("Delete account error:", error.response?.data || error.message);
            Alert.alert("Couldn't delete your account. Try again.");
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
                profileLoading,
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
