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
                    bottom: 30,
                    height: 65,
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
                    fontSize: 12,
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

                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="checkmark-circle"
                            color={color}
                            size={size + 4}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="achievements"
                options={{
                    title: "Awards",

                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="trophy"
                            color={color}
                            size={size + 4}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="statistics"
                options={{
                    title: "Stats",

                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="stats-chart"
                            color={color}
                            size={size + 4}
                        />
                    ),
                }}
            />
            <Tabs
                screenOptions={{
                    tabBarButton: (props) => (
                        <Pressable
                            {...props}
                            android_ripple={{ color: "transparent" }}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}