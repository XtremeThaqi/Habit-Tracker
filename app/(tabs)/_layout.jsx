import { Tabs } from "expo-router";
import { useParts } from "../../src/components/parts";
import { tabs } from "../../src/data/tabs";

export default function TabsLayout() {
    const { TabBar } = useParts();

    return (
        <Tabs
            screenOptions={{ headerShown: false }}
            tabBar={({ state, navigateToTab }) => (
                <TabBar
                    active={state.routes[state.index].name}
                    onPress={(name) => navigateToTab(state.routes.find((route) => route.name === name).key)}
                />
            )}
        >
            {tabs.map(({ name, title }) => <Tabs.Screen key={name} name={name} options={{ title }} />)}
        </Tabs>
    );
}
