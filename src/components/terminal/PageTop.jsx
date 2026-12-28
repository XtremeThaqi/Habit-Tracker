import { Pressable, View } from "react-native";
import Prompt from "./Prompt";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";

export default function PageTop({ command, onClose }) {
    const s = useStyles();

    return (
        <View style={s.header}>
            {onClose && (
                <Pressable style={s.back} onPress={onClose} accessibilityRole="button" accessibilityLabel="Back">
                    <Text style={s.backText}>{"< back"}</Text>
                </Pressable>
            )}
            <Prompt command={command} />
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    header: {
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 10,
        marginBottom: 8,
        paddingHorizontal: 20,
    },

    back: {
        height: "100%",
        justifyContent: "center",
        paddingRight: 14,
    },

    backText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
    },
}));
