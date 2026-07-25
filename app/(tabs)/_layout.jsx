import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: "absolute",
                    bottom: 25,
                    height: 60,
                    borderRadius: 100,
                    backgroundColor: "#151515",
                    borderTopWidth: 0,
                    paddingTop: 5,
                    marginHorizontal: width * 0.075,
                    elevation: 10,
                },
                tabBarActiveTintColor: "#ffffff",
                tabBarInactiveTintColor: "#777777",
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: "700",
                },
                tabBarItemStyle: {
                    justifyContent: "center",
                },
            }}
        >

            <Tabs.Screen
                name="index"
                options={{
                    title: "Habits",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={
                                focused
                                    ? "checkmark-circle"
                                    : "checkmark-circle-outline"
                            }
                            color={color}
                            size={size + 2}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="achievements"
                options={{
                    title: "Awards",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={
                                focused
                                    ? "trophy"
                                    : "trophy-outline"
                            }
                            color={color}
                            size={size + 2}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="statistics"
                options={{
                    title: "Stats",
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={
                                focused
                                    ? "stats-chart"
                                    : "stats-chart-outline"
                            }
                            color={color}
                            size={size + 2}
                        />
                    ),
                }}
            />

        </Tabs>
    );
}