import { Image } from "react-native";
import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../../src/context/AuthContext";
import { useLook } from "../../src/context/LookContext";

export default function TabsLayout() {
    const { user } = useAuth();
    const { colors, fonts } = useLook().look;

    const icon = (name) => ({ color }) => <MaterialCommunityIcons name={name} color={color} size={24} />;

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: "absolute",
                    bottom: 25,
                    height: 62,
                    marginHorizontal: 24,
                    paddingTop: 0,
                    paddingBottom: 0, // the bar floats, so it needs no space for the home bar
                    borderRadius: 31,
                    borderTopWidth: 0,
                    backgroundColor: colors.tabBar,
                },
                tabBarActiveTintColor: colors.tabActive,
                tabBarInactiveTintColor: colors.tabInactive,
                tabBarLabelStyle: {
                    fontFamily: fonts.semibold,
                    fontSize: 11,
                },
                tabBarItemStyle: {
                    justifyContent: "center",
                    paddingTop: 4,
                },
            }}
        >
            <Tabs.Screen name="index" options={{ title: "Habits", tabBarIcon: icon("calendar-blank") }} />
            <Tabs.Screen name="achievements" options={{ title: "Awards", tabBarIcon: icon("trophy-outline") }} />
            <Tabs.Screen name="statistics" options={{ title: "Stats", tabBarIcon: icon("chart-bar") }} />
            <Tabs.Screen
                name="you"
                options={{
                    title: "You",
                    tabBarIcon: user?.avatar
                        ? () => (
                            <Image
                                key={user.avatar}
                                source={{ uri: user.avatar }}
                                style={{ width: 26, height: 26, borderRadius: 13 }}
                            />
                        )
                        : icon("account-outline"),
                }}
            />
        </Tabs>
    );
}
