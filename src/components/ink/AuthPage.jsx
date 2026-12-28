import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Screen from "../Screen";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";

// the logo is smaller on Create account, because it has more fields
export default function AuthPage({ ref, fieldCount, children }) {
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const isSmall = fieldCount > 2;
    const size = isSmall ? 96 : 128;

    return (
        <Screen>
            <ScrollView
                ref={ref}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[s.content, { paddingTop: isSmall ? 16 : 40, paddingBottom: Math.max(bottom, 26) }]}
            >
                <Text style={[s.logo, { fontSize: size, marginVertical: size * -0.21 }]} allowFontScaling={false}>
                    h<Text style={s.slash}>/</Text>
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

    logo: {
        color: colors.text,
        fontFamily: fonts.bold,
        letterSpacing: -9,
        marginLeft: -6,
        paddingRight: 10, // iOS cuts the slash without this
    },

    slash: {
        color: colors.accent,
    },
}));
