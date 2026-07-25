import {
    View,
    Text,
    StyleSheet,
} from "react-native";
import { colors } from "../../theme";

export default function FooterRow() {
    return (
        <View style={s.container}>
            <Text style={s.text}>
                Made with ❤️
            </Text>
        </View>
    );
}

const s = StyleSheet.create({
    container: {
        alignItems: "center",
        marginTop: 30,
        marginBottom: 20,
    },

    text: {
        color: colors.muted,
        fontSize: 13,
        fontWeight: "600",
    },
});