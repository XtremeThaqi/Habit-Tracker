import { View, useWindowDimensions } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Easing, useDerivedValue } from "react-native-reanimated";
import Slash from "./Slash";
import Button from "../Button";
import Flood from "../Flood";
import Text from "../Text";
import Up from "../Up";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { getPart, useClock } from "../../utils/motion";

const floodCurve = Easing.bezierFn(0.5, 0, 0.3, 1);
const sizes = { 1: 210, 2: 155 }; // "5/5" and "12/12"

// orange and then black grow from the check, and then the numbers come up
export default function DayDone({ habits, text, point, ended, onEnd, onClose }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const { width, height } = useWindowDimensions();
    const clock = useClock(1800, ended, onEnd);
    const orange = useDerivedValue(() => getPart(clock.value, 0, 550, floodCurve));
    const black = useDerivedValue(() => getPart(clock.value, 180, 550, floodCurve));

    const count = habits.length;
    const size = (sizes[String(count).length] || 90) * Math.min(1, width / 390);
    const number = [s.number, { fontSize: size, letterSpacing: size * -0.067, paddingRight: size * 0.08, marginRight: size * -0.08 }];

    return (
        <View style={s.screen}>
            <StatusBar style="light" />
            <Flood {...point} color={colors.accent} part={orange} />
            <Flood {...point} color={colors.text} part={black} />

            <View style={[s.content, { top: height * 0.142 }]}>
                <Up clock={clock} delay={750}>
                    <View
                        style={[s.numbers, { marginLeft: size * -0.05, marginVertical: size * -0.16 }]}
                        accessible
                        accessibilityLabel={`${count}/${count}`}
                    >
                        <Text style={number} allowFontScaling={false}>{count}</Text>
                        <Slash clock={clock} delay={1150} size={size} />
                        <Text style={number} allowFontScaling={false}>{count}</Text>
                    </View>
                </Up>
                <Up clock={clock} delay={950}><Text style={s.title}>Day done.</Text></Up>
                <Up clock={clock} delay={1100}><Text style={s.text}>{text}</Text></Up>
            </View>

            <Up clock={clock} delay={1300} style={[s.close, { bottom: Math.max(bottom, 26) }]}>
                <Button title="Close" outline style={s.button} onPress={onClose} />
            </Up>
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    screen: {
        flex: 1,
        overflow: "hidden",
    },

    content: {
        position: "absolute",
        left: 20,
        right: 20,
    },

    numbers: {
        flexDirection: "row",
    },

    number: {
        color: colors.onDone,
        fontFamily: fonts.bold,
    },

    title: {
        color: colors.onDone,
        fontFamily: fonts.bold,
        fontSize: 46,
        letterSpacing: -2,
        marginTop: 30,
    },

    text: {
        color: colors.soft,
        fontFamily: fonts.regular,
        fontSize: 18,
        lineHeight: 26,
        marginTop: 6,
    },

    close: {
        position: "absolute",
        left: 20,
        right: 20,
    },

    button: {
        borderWidth: 0,
    },
}));
