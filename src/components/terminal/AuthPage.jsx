import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Screen from "../Screen";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";

export default function AuthPage({ ref, command, fieldCount, children }) {
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();

    return (
        <Screen>
            <ScrollView
                ref={ref}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[
                    s.content,
                    { paddingTop: fieldCount > 2 ? 16 : 69, paddingBottom: Math.max(bottom, 26) },
                ]}
            >
                <Text style={s.lines}>
                    habit 1.0{"\n"}connected to your streaks{"\n"}<Text style={s.command}>$ {command}</Text>
                </Text>
                {children}
            </ScrollView>
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
    },

    lines: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 24,
        marginBottom: 2,
    },

    command: {
        color: colors.accent,
    },
}));
