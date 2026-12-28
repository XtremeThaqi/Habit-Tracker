import { View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg from "react-native-svg";
import MapLines from "./MapLines";
import RoundButton from "../RoundButton";
import Text from "../Text";
import { smallMap } from "../../data/mapLines";
import { createStyles } from "../../utils/createStyles";

// the map goes from the top of the phone to behind the round corners of the sheet
export function MapTop({ children }) {
    const s = useStyles();
    const { top } = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const height = top + 73 + 40;

    return (
        <View style={s.top}>
            <View style={[s.map, { top: -top }]}>
                <Svg width={width} height={height} viewBox={`0 0 390 ${(height * 390) / width}`}>
                    <MapLines map={smallMap} />
                </Svg>
            </View>
            {children}
        </View>
    );
}

export default function PageTop({ title, onClose }) {
    const s = useStyles();

    return (
        <MapTop>
            {onClose ? (
                <>
                    <RoundButton icon="close" label="Close" onPress={onClose} />
                    <Text style={s.smallTitle}>{title}</Text>
                    <View style={s.space} />
                </>
            ) : (
                <Text style={s.title}>{title}</Text>
            )}
        </MapTop>
    );
}

const useStyles = createStyles(({ colors, fonts }) => ({
    top: {
        height: 73,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 10,
        paddingBottom: 17,
        paddingHorizontal: 20,
    },

    map: {
        position: "absolute",
        left: 0,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: 34,
        lineHeight: 46,
        letterSpacing: -0.8,
    },

    smallTitle: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 18,
    },

    space: {
        width: 46,
    },
}));
