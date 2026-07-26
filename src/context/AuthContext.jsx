import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api, {
    saveAuthToken,
    clearAuthToken,
    getAuthToken,
} from "../api/api";

import AsyncStorage from "@react-native-async-storage/async-storage";


const AuthContext = createContext();



export const AuthProvider = ({
    children,
}) => {

    const [user, setUser] = useState(null);

    const [token, setToken] = useState(null);

    const [profileImage, setProfileImage] = useState(null);

    const [loading, setLoading] = useState(true);



    const normalizeUser = (response) => {

        if (!response) {
            return null;
        }

        return response.data ?? response;

    };



    const userId =
        user?.id ||
        user?.data?.id;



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


            const saved =
                await AsyncStorage.getItem(
                    `profileImage_${userId}`
                );


            setProfileImage(saved);


        }
        catch (error) {

            console.log(
                "Profile image load error:",
                error.message
            );

        }

    };



    const updateProfileImage = async (
        image
    ) => {

        try {

            if (!userId) {

                console.log(
                    "No user ID for avatar"
                );

                return;

            }


            await AsyncStorage.setItem(
                `profileImage_${userId}`,
                image
            );


            setProfileImage(image);


        }
        catch (error) {

            console.log(
                "Profile image update error:",
                error.message
            );

        }

    };



    const checkAuth = async () => {

        try {

            const savedToken =
                await getAuthToken();



            if (!savedToken) {

                setLoading(false);

                return;

            }



            setToken(savedToken);



            const response =
                await api.get(
                    "/profile"
                );



            setUser(
                normalizeUser(
                    response
                )
            );


        }
        catch (error) {

            console.log(
                "Auth restore error:",
                error.response?.data ||
                error.message
            );


            await clearAuthToken();


            setToken(null);

            setUser(null);

        }
        finally {

            setLoading(false);

        }

    };



    const register = async (
        name,
        email,
        password,
        password_confirmation
    ) => {

        const response =
            await api.post(
                "/register",
                {
                    name,
                    email,
                    password,
                    password_confirmation,
                }
            );


        const userData =
            normalizeUser(
                response.data.user
            );


        const authToken =
            response.data.token;



        await saveAuthToken(
            authToken
        );


        setToken(
            authToken
        );


        setUser(
            userData
        );


        return response.data;

    };



    const login = async (
        email,
        password
    ) => {

        const response =
            await api.post(
                "/login",
                {
                    email,
                    password,
                }
            );


        const userData =
            normalizeUser(
                response.data.user
            );


        const authToken =
            response.data.token;



        await saveAuthToken(
            authToken
        );


        setToken(
            authToken
        );


        setUser(
            userData
        );


        return response.data;

    };



    const logout = async () => {

        try {

            await api.post(
                "/logout"
            );


        }
        catch (error) {

            console.log(
                "Logout API error:",
                error.response?.data ||
                error.message
            );

        }



        try {

            if (userId) {

                await AsyncStorage.removeItem(
                    `profileImage_${userId}`
                );

            }


        }
        catch (error) {

            console.log(
                "Avatar cleanup error:",
                error.message
            );

        }



        await clearAuthToken();



        setToken(null);

        setUser(null);

        setProfileImage(null);

    };



    return (

        <AuthContext.Provider

            value={{

                user,

                token,

                loading,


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

export const useAuth = () =>
    useContext(AuthContext);