import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import Constants from "expo-constants";

// the backend runs on the same computer as Expo
const host = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";

export const API_BASE_URL = `http://${host}:8010/api`;
export const AUTH_TOKEN_KEY = "habit-tracker.auth-token";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);

    if (token) {
      config.headers.Authorization = 'Bearer ' + token;
    }

    return config;
  } catch (error) {
    return Promise.reject(error);
  }
});

export const saveAuthToken = (token) => {
  return AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const clearAuthToken = () => {
  return AsyncStorage.removeItem(AUTH_TOKEN_KEY);
};

export const getAuthToken = () => {
  return AsyncStorage.getItem(AUTH_TOKEN_KEY);
};

export default api;
