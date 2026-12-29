import { Linking, Platform, ScrollView, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import RoundButton from "../src/components/RoundButton";
import Text from "../src/components/Text";
import { privacy, EMAIL, LAST_CHANGED } from "../src/data/privacy";
import { useLook } from "../src/context/LookContext";
import { showAlert } from "../src/utils/alert";
import { createStyles } from "../src/utils/createStyles";
import { goBack } from "../src/utils/pages";

const mail = `mailto:${EMAIL}`;
const openMail = () => Linking.openURL(mail).catch(() => showAlert("Couldn't open your mail app."));

// a real link in the browser, so it can also be copied there with a long press or a right click
const link = Platform.OS === "web" ? { href: mail } : { onPress: openMail };

// opens also without an account
export default function Privacy() {
    const { lowercase } = useLook().look;
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();

    return (
        <SafeAreaView edges={["top"]} style={s.page}>
            <View style={s.header}>
                <RoundButton icon="chevron-left" label="Back" onPress={goBack} />
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, { paddingBottom: bottom + 26 }]}>
                <Text style={s.title} accessibilityRole="header">Privacy</Text>
                {privacy.map(({ title, text }) => (
                    <View key={title}>
                        <Text style={s.heading} accessibilityRole="header">{lowercase && "# "}{title}</Text>
                        <Text style={s.text}>{text}</Text>
                    </View>
                ))}

                <Text style={s.heading} accessibilityRole="header">{lowercase && "# "}Questions</Text>
                <View style={s.row}>
                    <Text style={s.text}>Habit is made by Erblin. Write to </Text>
                    <Text style={[s.text, s.email]} selectable accessibilityRole="link" {...link}>{EMAIL}</Text>
                    <Text style={s.text}>.</Text>
                </View>
                <Text style={[s.text, s.changed]}>Last changed: {LAST_CHANGED}</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, lowercase }) => ({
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

    heading: {
        color: lowercase ? colors.accent : colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.heading,
        lineHeight: 22,
        marginTop: 18,
        marginBottom: 4,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.text,
        lineHeight: sizes.text + 6,
    },

    row: {
        flexDirection: "row",
        flexWrap: "wrap",
    },

    email: {
        color: colors.text,
    },

    changed: {
        marginTop: 18,
    },
}));
