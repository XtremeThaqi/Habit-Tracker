import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStyles } from "../utils/createStyles";

// only the top is safe, so the pages scroll behind the tab bar.
// top stays where it is, and the rest is on the sheet under it
export default function Screen({ top, children }) {
    const s = useStyles();

    return (
        <SafeAreaView edges={["top"]} style={s.screen}>
            {top}
            <View style={s.sheet}>{children}</View>
        </SafeAreaView>
    );
}

const useStyles = createStyles(({ colors, sheetRadius }) => ({
    screen: {
        flex: 1,
        backgroundColor: colors.bg,
    },

    sheet: {
        flex: 1,
        backgroundColor: colors.sheet,
        borderTopLeftRadius: sheetRadius,
        borderTopRightRadius: sheetRadius,
        overflow: sheetRadius ? "hidden" : "visible",
    },
}));
