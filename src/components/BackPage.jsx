import { ScrollView, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import RoundButton from "./RoundButton";
import Text from "./Text";
import { createStyles } from "../utils/createStyles";
import { goBack } from "../utils/pages";

// a page with a back button and a big title, for example Privacy
export default function BackPage({ ref, title, children }) {
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();

    return (
        <SafeAreaView edges={["top"]} style={s.page}>
            <View style={s.header}>
                <RoundButton icon="chevron-left" label="Back" onPress={goBack} />
            </View>
            <ScrollView
                ref={ref}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={[s.content, { paddingBottom: bottom + 26 }]}
            >
                <Text style={s.title} accessibilityRole="header">{title}</Text>
                {children}
            </ScrollView>
        </SafeAreaView>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    page: {
        flex: 1,
        backgroundColor: colors.sheet,
    },

    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 8,
    },

    content: {
        paddingHorizontal: 20,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: sizes.title,
        letterSpacing: -1.2,
        marginTop: 4,
    },
}));
