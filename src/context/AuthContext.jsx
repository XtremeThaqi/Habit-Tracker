import { createContext, useContext, useEffect, useRef, useState } from "react";
import api, { saveAuthToken, clearAuthToken, getAuthToken } from "../api/api";
import { useLook } from "./LookContext";
import { showAlert } from "../utils/alert";
import { getAvatarForm, pickAvatar } from "../utils/avatar";
import { TOO_MANY_TEXT } from "../utils/errors";
import { cancelAllReminders, clearDailyReminder } from "../utils/notifications";
import { getLoginOpening } from "../utils/opening";

const AuthContext = createContext();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const AuthProvider = ({ children }) => {
    const { setOpening } = useLook();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true); // until the saved token is read
    const [profileLoading, setProfileLoading] = useState(true); // until the server answered at the start
    const [avatarSaving, setAvatarSaving] = useState(false);
    const isSavingAvatar = useRef(false);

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
        // the app opens without the name when the server sleeps
        if (savedToken) await Promise.race([loadProfile(), wait(2000)]);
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
        await clearDailyReminder();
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

    const startDemo = async () => {
        await openSession(await api.post("/demo"));
    };

    // the server logs out all other devices
    const changePassword = async (oldPassword, password) => {
        await api.put("/profile/password", { old_password: oldPassword, password });
    };

    // You and Account both show the picture, so it is saved here
    const changeAvatar = async () => {
        if (isSavingAvatar.current) return;
        try {
            const image = await pickAvatar();
            if (!image || isSavingAvatar.current) return; // a double tap can open two pickers
            isSavingAvatar.current = true;
            setAvatarSaving(true);
            const response = await api.post("/profile/avatar", await getAvatarForm(image), {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setUser(response.data.data);
        } catch (error) {
            console.log("Avatar upload error:", error.response?.data || error.message);
            const status = error.response?.status;
            if (status === 429) showAlert(TOO_MANY_TEXT);
            // without a request the phone or the browser couldn't open the file
            else if (status === 422 || !error.isAxiosError) showAlert("Use a JPG, PNG or WebP picture.");
            else showAlert("Couldn't change the picture. Try again.");
        }
        isSavingAvatar.current = false;
        setAvatarSaving(false);
    };

    const deleteAccount = async () => {
        try {
            await api.delete("/profile");
            await clearSession();
            showAlert("Account Deleted", "Your account has been permanently removed.");
        } catch (error) {
            console.log("Delete account error:", error.response?.data || error.message);
            showAlert("Couldn't delete your account. Try again.");
        }
    };

    const logout = () => {
        showAlert("Log out", "Are you sure you want to log out?", [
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
                startDemo,
                logout,
                changePassword,
                avatarSaving,
                changeAvatar,
                deleteAccount,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
