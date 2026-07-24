import React from "react";

import {
    NavigationContainer
} from "@react-navigation/native";

import {
    createNativeStackNavigator
} from "@react-navigation/native-stack";

import { useAuth } from "../context/AuthContext";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";

import HomeScreen from "../screens/HomeScreen";
import HabitsScreen from "../screens/HabitsScreen";
import AchievementsScreen from "../screens/AchievementsScreen";


const Stack = createNativeStackNavigator();



export default function AppNavigator() {

    const { user, loading } = useAuth();


    if (loading) {
        return null;
    }



    return (

        <NavigationContainer>

            <Stack.Navigator
                screenOptions={{
                    headerShown: false
                }}
            >


                {
                    user ? (

                        <>

                            <Stack.Screen
                                name="Home"
                                component={HomeScreen}
                            />

                            <Stack.Screen
                                name="Habits"
                                component={HabitsScreen}
                            />

                            <Stack.Screen
                                name="Achievements"
                                component={AchievementsScreen}
                            />


                        </>

                    ) : (

                        <>

                            <Stack.Screen
                                name="Login"
                                component={LoginScreen}
                            />


                            <Stack.Screen
                                name="Register"
                                component={RegisterScreen}
                            />

                        </>

                    )
                }


            </Stack.Navigator>


        </NavigationContainer>

    );

}