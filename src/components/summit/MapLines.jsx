import { Path } from "react-native-svg";
import { useLook } from "../../context/LookContext";

// map comes from data/mapLines.js. Put it inside an Svg
export default function MapLines({ map }) {
    const { mapLine } = useLook().look.colors;

    return (
        <>
            <Path d={map.thin} fill="none" stroke={mapLine} strokeOpacity={0.5} />
            <Path d={map.thick} fill="none" stroke={mapLine} strokeOpacity={0.95} strokeWidth={1.8} />
        </>
    );
}
