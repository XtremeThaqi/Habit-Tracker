import Text from "./Text";
import { createStyles } from "../utils/createStyles";

export default function Heading({ children, style }) {
    const s = useStyles();
    return <Text style={[s.heading, style]}>{children}</Text>;
}

const useStyles = createStyles(({ colors, fonts, sizes }) => ({
    heading: {
        color: colors.heading,
        fontFamily: fonts.heading,
        fontSize: sizes.heading,
        lineHeight: 22,
        marginTop: 22,
        marginBottom: 10,
    },
}));
