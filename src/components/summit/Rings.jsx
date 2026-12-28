import { View, useWindowDimensions } from "react-native";
import Animated, { Easing, interpolate, useAnimatedStyle } from "react-native-reanimated";
import Svg from "react-native-svg";
import MapLines from "./MapLines";
import { bigMap } from "../../data/mapLines";
import { getPart } from "../../utils/motion";

const TOP_X = 262; // the top of the mountain on the map
const TOP_Y = 112;
const PER_GROUP = 4;
const easeOut = Easing.out(Easing.quad);

// every line starts right of the top, so the first number says how big it is
const lines = ["thick", "thin"]
    .flatMap((kind) => bigMap[kind].split("M").slice(1).map((line) => ({ kind, path: `M${line}`, size: parseFloat(line) - TOP_X })))
    .sort((a, b) => a.size - b.size);

// some lines move together, because each group is one picture for the phone
const groups = [];
for (let i = 0; i < lines.length; i += PER_GROUP) {
    const group = lines.slice(i, i + PER_GROUP);
    const join = (kind) => group.filter((line) => line.kind === kind).map((line) => line.path).join("");
    groups.push({
        map: { thick: join("thick"), thin: join("thin") },
        size: group[group.length - 1].size * 1.2, // half of the picture, some lines are wider on the left
    });
}

function Group({ map, size, delay, clock }) {
    const scale = useWindowDimensions().width / 390;
    const half = size * scale;
    const halfHeight = half * 0.75;

    const spreadStyle = useAnimatedStyle(() => {
        const part = getPart(clock.value, delay, 800, easeOut);
        return { opacity: Math.min(1, part / 0.6), transform: [{ scale: interpolate(part, [0, 1], [0.4, 1]) }] };
    });

    return (
        <Animated.View style={[{ position: "absolute", left: -half, top: -halfHeight }, spreadStyle]}>
            <Svg
                width={half * 2}
                height={halfHeight * 2}
                viewBox={`${TOP_X - size} ${TOP_Y - size * 0.75} ${size * 2} ${size * 1.5}`}
            >
                <MapLines map={map} />
            </Svg>
        </Animated.View>
    );
}

// the lines of the map spread out around x, y
export default function Rings({ x, y, clock }) {
    return (
        <View style={{ position: "absolute", left: x, top: y }}>
            {groups.map((group, i) => <Group key={i} {...group} delay={90 + i * 170} clock={clock} />)}
        </View>
    );
}
