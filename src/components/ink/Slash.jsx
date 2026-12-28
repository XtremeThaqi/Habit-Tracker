import { Easing, useDerivedValue } from "react-native-reanimated";
import Reveal from "../Reveal";
import Text from "../Text";
import { createStyles } from "../../utils/createStyles";
import { getPart } from "../../utils/motion";

const easeIn = Easing.in(Easing.quad);

// the orange slash cuts in from the top
export default function Slash({ clock, delay, size }) {
    const s = useStyles();
    const part = useDerivedValue(() => getPart(clock.value, delay, 450, easeIn));

    // a slash is wider than its place in the text, so it gets some more
    return (
        <Reveal part={part} from="top" style={{ marginLeft: size * -0.1, marginRight: size * -0.167 }}>
            <Text style={[s.slash, { fontSize: size, paddingHorizontal: size * 0.1 }]} allowFontScaling={false}>/</Text>
        </Reveal>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    slash: {
        color: colors.accent,
        fontFamily: fonts.bold,
    },
}));
