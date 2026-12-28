import { Text } from "react-native";
import { createStyles } from "../utils/createStyles";

export function PageTitle({ children }) {
    const s = useStyles();
    return <Text style={s.title}>{children}</Text>;
}

export function Heading({ children, style }) {
    const s = useStyles();
    return <Text style={[s.heading, style]}>{children}</Text>;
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

    heading: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 17,
        lineHeight: 22,
        marginTop: 22,
        marginBottom: 10,
    },
}));
