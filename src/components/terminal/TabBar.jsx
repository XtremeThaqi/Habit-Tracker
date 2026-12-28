import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Text from "../Text";
import { tabs } from "../../data/tabs";
import { createStyles } from "../../utils/createStyles";

export default function TabBar({ active, onPress }) {
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();

    return (
        <View style={[s.bar, { paddingBottom: Math.max(bottom, 18) }]}>
            {tabs.map(({ name, title }) => (
                <Pressable
                    key={name}
                    style={s.tab}
                    hitSlop={{ left: 10, right: 10 }}
                    onPress={() => onPress(name)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: name === active }}
                    accessibilityLabel={title}
                >
                    <Text style={[s.text, name === active && s.active]}>{title}</Text>
                </Pressable>
            ))}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    bar: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        borderTopWidth: 1,
        borderTopColor: colors.line,
        backgroundColor: colors.tabBar,
    },

    tab: {
        height: 53,
        justifyContent: "center",
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 18,
        paddingVertical: 7,
        paddingHorizontal: 9,
    },

    active: {
        color: colors.onDone,
        fontFamily: fonts.bold,
        backgroundColor: colors.accent,
    },
}));
