import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import Constants from "expo-constants";

// the address of the online server, for example https://habit.onrender.com
export const onlineUrl = process.env.EXPO_PUBLIC_API_URL;

// without it the backend runs on the same computer as Expo
const host = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";
const TOKEN_KEY = "habit-tracker.auth-token";

const api = axios.create({
    baseURL: `${onlineUrl || `http://${host}:8010`}/api`,
    timeout: onlineUrl ? 90000 : 10000, // the free server sleeps and needs about a minute to wake up
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(async (config) => {
    const token = await getAuthToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const saveAuthToken = (token) => AsyncStorage.setItem(TOKEN_KEY, token);
export const clearAuthToken = () => AsyncStorage.removeItem(TOKEN_KEY);
export const getAuthToken = () => AsyncStorage.getItem(TOKEN_KEY);

export default api;
