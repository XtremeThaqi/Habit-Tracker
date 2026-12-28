import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { toCommand } from "./Prompt";
import FocusFrame from "../FocusFrame";
import Text from "../Text";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";
import { inMinutes } from "../../utils/goals";

const COLUMNS = 15;
const BLOCKS = COLUMNS * 10;
const WIDTH = 350;
const HEIGHT = 225;
const GAP = 5;
const BLOCK = (WIDTH - (COLUMNS - 1) * GAP) / COLUMNS;

function getPath(from, to) {
    let path = "";
    for (let i = from; i < to; i++) {
        path += `M${(i % COLUMNS) * (BLOCK + GAP)} ${Math.floor(i / COLUMNS) * 23}h${BLOCK}v18h-${BLOCK}z`;
    }
    return path;
}

// the blocks fill one after another. part = how much of the time is over
export default function Focus({ habit, time, part, ...actions }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { top } = useSafeAreaInsets();
    const width = useWindowDimensions().width - 40;
    const size = (time.length > 5 ? 74 : 84) * Math.min(1, width / WIDTH);
    const filled = Math.floor(part * BLOCKS);

    return (
        <FocusFrame title={`$ focus ${toCommand(habit.name)}`} {...actions}>
            <View style={[s.content, { top: top + 87 }]}>
                <Text style={[s.time, { fontSize: size, lineHeight: size * 1.15, letterSpacing: size * -0.05 }]} allowFontScaling={false}>
                    {time}
                </Text>
                <Svg width={width} height={(width * HEIGHT) / WIDTH} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
                    <Path d={getPath(filled, BLOCKS)} fill={colors.faint} />
                    <Path d={getPath(0, filled)} fill={colors.accent} />
                </Svg>
                <Text style={s.text}>{Math.floor(part * 100)}% of {inMinutes(habit.target)}</Text>
            </View>
        </FocusFrame>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    content: {
        position: "absolute",
        left: 20,
        right: 20,
    },

    time: {
        color: colors.text,
        fontFamily: fonts.bold,
        marginBottom: 21,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
        marginTop: 20,
    },
}));
