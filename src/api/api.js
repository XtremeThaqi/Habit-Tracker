import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export const API_BASE_URL = "http://192.168.0.19:8000/api";
export const AUTH_TOKEN_KEY = "habit-tracker.auth-token";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export const saveAuthToken = (token) =>
    AsyncStorage.setItem(AUTH_TOKEN_KEY, token);

export const clearAuthToken = () =>
    AsyncStorage.removeItem(AUTH_TOKEN_KEY);

export const getAuthToken = () =>
    AsyncStorage.getItem(AUTH_TOKEN_KEY);

export default api;
