import { Pressable, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Text from "./Text";
import { looks } from "../looks";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

function InkPreview() {
    const s = useStyles();
    return (
        <>
            <Text style={s.number} allowFontScaling={false}>3<Text style={s.slash}>/</Text>5</Text>
            <View style={s.bar} />
            <View style={[s.bar, s.shortBar]} />
        </>
    );
}

function TerminalPreview() {
    const s = useStyles();
    return <Text style={s.code} allowFontScaling={false}>{"$ today\n[x] 12d\n[ ] 21d"}</Text>;
}

function SummitPreview() {
    const { colors } = looks.summit;
    return (
        <Svg width={76} height={62} viewBox="0 0 76 62">
            <Path d="M0 62L16 40L28 46L52 12L64 30L76 22V62Z" fill={colors.hill} />
            <Path d="M0 60L16 40L28 46L52 12" fill="none" stroke={colors.accent} strokeWidth={4} strokeLinejoin="round" />
            <Circle cx={52} cy={12} r={6} fill={colors.accent} />
        </Svg>
    );
}

const previews = { ink: InkPreview, terminal: TerminalPreview, summit: SummitPreview };

export default function LookPicker() {
    const { look, changeLook } = useLook();
    const s = useStyles();

    return (
        <View style={s.row}>
            {Object.values(looks).map(({ name, title, colors }) => {
                const Preview = previews[name];
                const chosen = name === look.name;
                return (
                    <Pressable
                        key={name}
                        style={s.look}
                        onPress={(event) => changeLook(name, event)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: chosen }}
                        accessibilityLabel={title}
                    >
                        <View style={[s.preview, { backgroundColor: name === "ink" ? colors.card : colors.bg }]}>
                            <Preview />
                        </View>
                        <View style={[s.frame, chosen && s.chosenFrame]} />
                        <Text style={[s.name, chosen && s.chosenName]}>{title}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const useStyles = createStyles(({ colors, fonts, radius }) => {
    const corner = Math.min(radius, 20);

    return {
        row: {
            flexDirection: "row",
            gap: 12,
        },

        look: {
            flex: 1,
        },

        preview: {
            height: 84,
            padding: 12,
            borderRadius: corner,
            overflow: "hidden",
        },

        // around the preview, so it doesn't make it smaller
        frame: {
            position: "absolute",
            top: -1,
            left: -1,
            right: -1,
            height: 86,
            borderRadius: corner && corner + 1,
            borderWidth: 1,
            borderColor: colors.line,
        },

        chosenFrame: {
            top: -3,
            left: -3,
            right: -3,
            height: 90,
            borderRadius: corner && corner + 3,
            borderWidth: 3,
            borderColor: colors.accent,
        },

        name: {
            color: colors.muted,
            fontFamily: fonts.medium,
            fontSize: 15,
            lineHeight: 20,
            textAlign: "center",
            marginTop: 9,
        },

        chosenName: {
            color: colors.text,
            fontFamily: fonts.bold,
        },

        number: {
            color: looks.ink.colors.text,
            fontFamily: looks.ink.fonts.bold,
            fontSize: 34,
            lineHeight: 40,
            letterSpacing: -2,
            marginVertical: -3,
        },

        slash: {
            color: looks.ink.colors.accent,
        },

        bar: {
            height: 6,
            borderRadius: 3,
            backgroundColor: looks.ink.colors.text,
            marginTop: 8,
        },

        shortBar: {
            width: "70%",
            marginTop: 5,
        },

        code: {
            color: looks.terminal.colors.accent,
            fontFamily: looks.terminal.fonts.regular,
            fontSize: 14,
            lineHeight: 20,
        },
    };
});
