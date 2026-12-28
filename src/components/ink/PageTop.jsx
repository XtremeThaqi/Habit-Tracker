import { View } from "react-native";
import RoundButton from "../RoundButton";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";

// a big title, or a small one with a close button
export default function PageTop({ title, onClose }) {
    const s = useStyles();

    if (!title) return null;
    if (!onClose) return <Text style={s.title}>{title}</Text>;

    return (
        <View style={s.header}>
            <RoundButton icon="close" label="Close" onPress={onClose} />
            <Text style={s.smallTitle}>{title}</Text>
            <View style={s.space} />
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    // iOS cuts letters when lineHeight is smaller than the font, so the margins make big text tight
    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 46,
        letterSpacing: -2,
        marginTop: 5,
        marginBottom: 9,
        paddingHorizontal: 20,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 10,
    },

    smallTitle: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 18,
    },

    space: {
        width: 46,
    },
}));
