import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useLook } from "../context/LookContext";

// a line on top of a row. It is an Svg when it is dashed, because iOS can't draw a dashed border on one side
export default function Line() {
    const { look } = useLook();
    const place = { position: "absolute", top: 0, left: 0, right: 0, height: 1 };

    if (!look.dashed) return <View style={[place, { backgroundColor: look.colors.line }]} />;

    return (
        <View style={place}>
            <Svg width="100%" height={1}>
                <Path d="M0 0.5H1000" stroke={look.colors.line} strokeDasharray="3 2" />
            </Svg>
        </View>
    );
}
