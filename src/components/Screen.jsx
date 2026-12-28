import { SafeAreaView } from "react-native-safe-area-context";
import { createStyles } from "../utils/createStyles";

// only the top, so the pages scroll behind the tab bar
export default function Screen({ children }) {
    const s = useStyles();
    return <SafeAreaView edges={["top"]} style={s.screen}>{children}</SafeAreaView>;
}

const useStyles = createStyles(({ colors }) => ({
    screen: {
        flex: 1,
        backgroundColor: colors.bg,
    },
}));
