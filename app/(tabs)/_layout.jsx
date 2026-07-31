import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Dimensions, Image } from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { colors } from "../../src/theme";

const { width } = Dimensions.get("window");

export default function TabsLayout() {
    const { user } = useAuth();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: "absolute",
                    bottom: 25,
                    height: 60,
                    borderRadius: 100,
                    backgroundColor: colors.card,
                    borderTopWidth: 1,
                    borderWidth: 1,
                    borderColor: colors.border,
                    paddingTop: 4,
                    marginHorizontal: width * 0.07,
                    elevation: 10,
                },
                tabBarActiveTintColor: colors.text,
                tabBarInactiveTintColor: colors.muted,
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
                            name={focused ? "calendar" : "calendar-outline"}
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
            <Tabs.Screen
                name="you"
                options={{
                    title: "You",
                    tabBarIcon: ({ color, size, focused }) => {
                        if (user?.avatar) {
                            return (
                                <Image
                                    key={user.avatar}
                                    source={{ uri: user.avatar }}
                                    style={{
                                        width: size + 4,
                                        height: size + 4,
                                        borderRadius: (size + 4) / 2,
                                    }}
                                />
                            );
                        }
                        return (
                            <Ionicons
                                name={
                                    focused
                                        ? "person"
                                        : "person-outline"
                                }
                                color={color}
                                size={size + 2}
                            />
                        );
                    },
                }}
            />
        </Tabs>
    );
}