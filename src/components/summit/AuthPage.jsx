import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, G, Path } from "react-native-svg";
import MapLines from "./MapLines";
import ScrollPage from "./ScrollPage";
import { bigMap } from "../../data/mapLines";
import { useLook } from "../../context/LookContext";
import { createStyles } from "../../utils/createStyles";

// the map gets the space that the form doesn't need, so it is lower on Create account
export default function AuthPage({ ref, fieldCount, extraHeight, children }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const { width, height: screen } = useWindowDimensions();
    const bottomSpace = Math.max(bottom, 26);
    const height = Math.max(100, Math.min(300, screen - bottomSpace - 232 - fieldCount * 102 - extraHeight));

    const scale = width / 390;
    const mapHeight = height / scale;
    const endY = mapHeight * 0.4;
    const startY = mapHeight - 8;
    const middleY = endY + (startY - endY) * 0.52;

    return (
        <ScrollPage
            ref={ref}
            height={height}
            bottomSpace={bottomSpace}
            top={
                <View style={s.map}>
                    <Svg width={width} height={height + 30} viewBox={`0 0 390 ${mapHeight + 30}`}>
                        <G transform={`translate(0 ${endY - 112})`}><MapLines map={bigMap} /></G>
                        <Path
                            d={`M40 ${startY}C90 ${startY - 12} 110 ${middleY + 26} 150 ${middleY}S230 ${endY + 50} 262 ${endY}`}
                            fill="none"
                            stroke={colors.accent}
                            strokeWidth={4}
                            strokeLinecap="round"
                        />
                        <Circle cx={40} cy={startY} r={9} fill={colors.accent} />
                        <Circle cx={262} cy={endY} r={12} fill={colors.accent} />
                    </Svg>
                </View>
            }
        >
            <View style={s.space} />
            {children}
        </ScrollPage>
    );
}

const useStyles = createStyles(() => ({
    map: {
        position: "absolute",
        top: 0,
        left: 0,
    },

    space: {
        height: 9,
    },
}));
