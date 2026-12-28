import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Sheet from "./Sheet";
import Text from "./Text";
import { ICON_CATEGORIES } from "../data/icons";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";

const CATEGORIES = Object.keys(ICON_CATEGORIES);
const GAP = 9;
const HEIGHT = 56;

function findCategory(icon) {
    return CATEGORIES.find((name) => ICON_CATEGORIES[name].some((item) => item.name === icon)) || CATEGORIES[0];
}

// render it only while it is open
export default function IconPicker({ icon, onPick, onClose }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { width } = useWindowDimensions();
    const [category, setCategory] = useState(findCategory(icon));
    const chips = useRef(null);
    const chipX = useRef({});

    const iconWidth = (width - 40 - GAP * 4) / 5 - 0.1; // a bit less, so five always fit

    const showChip = () => {
        chips.current?.scrollTo({ x: Math.max(0, (chipX.current[category] || 0) - 20), animated: false });
    };

    useEffect(showChip, [category]);

    return (
        <Sheet style={s.sheet} onClose={onClose}>
            {(close) => (
                <>
                    <View style={s.header}>
                        <Text style={s.title}>Icon</Text>
                        <Pressable onPress={close} hitSlop={14} accessibilityRole="button" accessibilityLabel="Done">
                            <Text style={[s.title, s.done]}>Done</Text>
                        </Pressable>
                    </View>

                    <ScrollView
                        ref={chips}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={s.chips}
                        contentContainerStyle={s.chipsContent}
                    >
                        {CATEGORIES.map((item) => (
                            <Pressable
                                key={item}
                                onPress={() => setCategory(item)}
                                onLayout={(event) => {
                                    chipX.current[item] = event.nativeEvent.layout.x;
                                    if (item === category) showChip();
                                }}
                                style={[s.chip, category === item && s.chipActive]}
                            >
                                <Text style={[s.chipText, category === item && s.chipTextActive]}>{item}</Text>
                            </Pressable>
                        ))}
                    </ScrollView>

                    <View style={s.grid}>
                        {ICON_CATEGORIES[category].map((item) => {
                            const selected = icon === item.name;
                            return (
                                <Pressable
                                    key={item.name}
                                    onPress={() => onPick(item.name)}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected }}
                                    accessibilityLabel={item.name}
                                    style={[s.icon, { width: iconWidth }, selected && s.iconActive]}
                                >
                                    <MaterialCommunityIcons
                                        name={item.name}
                                        size={27}
                                        color={selected ? colors.selectedText : colors.text}
                                    />
                                </Pressable>
                            );
                        })}
                    </View>
                </>
            )}
        </Sheet>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, radius, card, buttonRadius }) => ({
    sheet: {
        padding: 20,
        paddingBottom: 44,
        backgroundColor: colors.sheet,
        borderTopLeftRadius: radius && 30,
        borderTopRightRadius: radius && 30,
        borderTopWidth: radius ? 0 : 1,
        borderTopColor: colors.accent,
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
    },

    title: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 18,
        lineHeight: 23,
    },

    done: {
        color: colors.outline,
    },

    // the chips scroll to the edge of the phone
    chips: {
        marginHorizontal: -20,
        flexGrow: 0,
    },

    chipsContent: {
        paddingHorizontal: 20,
        gap: 8,
    },

    chip: {
        height: 42,
        justifyContent: "center",
        paddingHorizontal: sizes.chipSpace,
        ...card,
        borderRadius: Math.min(buttonRadius, 21),
        borderWidth: 1,
        borderColor: colors.line,
    },

    chipActive: {
        backgroundColor: colors.done,
        borderColor: colors.done,
    },

    chipText: {
        color: colors.text,
        fontFamily: fonts.chip,
        fontSize: 15,
    },

    chipTextActive: {
        color: colors.onDone,
    },

    // three rows, so the sheet doesn't jump when a category has fewer icons
    grid: {
        minHeight: HEIGHT * 3 + GAP * 2,
        flexDirection: "row",
        flexWrap: "wrap",
        alignContent: "flex-start",
        gap: GAP,
        marginTop: 12,
    },

    icon: {
        height: HEIGHT,
        alignItems: "center",
        justifyContent: "center",
        ...card,
        borderRadius: Math.min(radius, 18),
    },

    iconActive: {
        backgroundColor: colors.selected,
        borderWidth: sizes.selectedLine,
        borderColor: colors.selectedLine,
    },
}));
