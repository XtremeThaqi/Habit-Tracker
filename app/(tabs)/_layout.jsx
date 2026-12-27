import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Dimensions, Image } from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { colors } from "../../src/theme";

const { width } = Dimensions.get("window");
const ICON_SIZE = 22;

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
                    paddingTop: 0,
                    paddingBottom: 0, // the bar floats, so it needs no space for the home bar
                    marginHorizontal: width * 0.06,
                    elevation: 10,
                },
                tabBarActiveTintColor: colors.orange,
                tabBarInactiveTintColor: colors.muted,
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: "600",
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
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "calendar-clear" : "calendar-clear-outline"}
                            color={color}
                            size={ICON_SIZE}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="achievements"
                options={{
                    title: "Awards",
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={
                                focused
                                    ? "trophy"
                                    : "trophy-outline"
                            }
                            color={color}
                            size={ICON_SIZE}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="statistics"
                options={{
                    title: "Stats",
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={
                                focused
                                    ? "stats-chart"
                                    : "stats-chart-outline"
                            }
                            color={color}
                            size={ICON_SIZE}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="you"
                options={{
                    title: "You",
                    tabBarIcon: ({ color, focused }) => {
                        if (user?.avatar) {
                            return (
                                <Image
                                    key={user.avatar}
                                    source={{ uri: user.avatar }}
                                    style={{
                                        width: ICON_SIZE + 4,
                                        height: ICON_SIZE + 4,
                                        borderRadius: (ICON_SIZE + 4) / 2,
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
                                size={ICON_SIZE}
                            />
                        );
                    },
                }}
            />
        </Tabs>
    );
}