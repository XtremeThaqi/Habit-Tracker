import Svg, { Path } from "react-native-svg";
import { useLook } from "../../context/LookContext";

const digits = [
    [" ### ", "#   #", "#  ##", "# # #", "##  #", "#   #", " ### "],
    ["  #  ", " ##  ", "  #  ", "  #  ", "  #  ", "  #  ", " ### "],
    [" ### ", "#   #", "    #", "   # ", "  #  ", " #   ", "#####"],
    [" ### ", "#   #", "    #", "  ## ", "    #", "#   #", " ### "],
    ["   # ", "  ## ", " # # ", "#  # ", "#####", "   # ", "   # "],
    ["#####", "#    ", "#### ", "    #", "    #", "#   #", " ### "],
    [" ### ", "#    ", "#    ", "#### ", "#   #", "#   #", " ### "],
    ["#####", "    #", "   # ", "  #  ", "  #  ", "  #  ", "  #  "],
    [" ### ", "#   #", "#   #", " ### ", "#   #", "#   #", " ### "],
    [" ### ", "#   #", "#   #", " ####", "    #", "    #", " ### "],
];

const SIZE = 21;
const STEP = 25;

// a number made of blocks, 5 x 7 for each digit. More digits get smaller blocks
export default function PixelNumber({ value, maxWidth }) {
    const { colors } = useLook().look;
    const paths = { on: "", off: "" };

    [...String(value)].forEach((digit, i) => {
        digits[digit].forEach((line, row) => {
            [...line].forEach((block, column) => {
                paths[block === "#" ? "on" : "off"] +=
                    `M${(i * 6 + column) * STEP} ${row * STEP}h${SIZE}v${SIZE}h-${SIZE}z`;
            });
        });
    });

    const width = (String(value).length * 6 - 1) * STEP - (STEP - SIZE);
    const height = 7 * STEP - (STEP - SIZE);
    const scale = Math.min(1, maxWidth / width);

    return (
        <Svg
            width={width * scale}
            height={height * scale}
            viewBox={`0 0 ${width} ${height}`}
            accessibilityLabel={String(value)}
        >
            <Path d={paths.off} fill={colors.weak} />
            <Path d={paths.on} fill={colors.accent} />
        </Svg>
    );
}
