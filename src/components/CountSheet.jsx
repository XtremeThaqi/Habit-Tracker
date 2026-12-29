import { useRef, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "./Button";
import Sheet from "./Sheet";
import Text from "./Text";
import TextField from "./TextField";
import { useHabits } from "../context/HabitContext";
import { useLook } from "../context/LookContext";
import { createStyles } from "../utils/createStyles";
import { getOfGoal, getProgress } from "../utils/goals";
import { getDigits } from "../utils/numbers";

// the user types how much of a count is done today. Render it only while it is open
export default function CountSheet({ habit, onClose }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const { bottom } = useSafeAreaInsets();
    const { saveCount } = useHabits();
    const [text, setText] = useState(String(getProgress(habit)));
    const field = useRef(null);
    const saved = useRef(null); // the number and the tap, null when the sheet closes without saving
    const isDone = getProgress(habit) === habit.target;

    const save = (number, event, close) => {
        if (saved.current) return; // only the first tap counts
        saved.current = { number, event };
        close();
    };

    // the number changes after the sheet is gone, so the animations can be seen
    const finish = () => {
        onClose();
        if (saved.current) saveCount(habit.id, saved.current.number, saved.current.event);
    };

    return (
        <Sheet field={field} style={[s.sheet, { paddingBottom: bottom + 14 }]} onClose={finish}>
            {(close) => (
                <>
                    <View style={s.under} />
                    <Text style={s.name} numberOfLines={1}>{habit.name}</Text>
                    <View style={s.row}>
                        <View>
                            {/* it can't be seen, it makes the field as wide as the number */}
                            <Text style={[s.number, s.hidden]} allowFontScaling={false} aria-hidden>{text || "0"}</Text>
                            <TextField
                                ref={field}
                                value={text}
                                onChangeText={(value) => setText(getDigits(value))}
                                onSubmitEditing={(event) => text && save(Number(text), event, close)}
                                submitBehavior="submit"
                                keyboardType="number-pad"
                                maxLength={5}
                                selectTextOnFocus
                                selectionColor={colors.accent}
                                allowFontScaling={false}
                                accessibilityLabel={`How much of ${habit.name}`}
                                style={[s.number, s.field]}
                            />
                        </View>
                        <Text style={s.goal} numberOfLines={2}>{getOfGoal(habit)}</Text>
                    </View>
                    <View style={s.buttons}>
                        {!isDone && (
                            <Button
                                title="All done"
                                outline
                                style={[s.button, s.allDone]}
                                onPress={(event) => save(habit.target, event, close)}
                            />
                        )}
                        <Button
                            title="Save"
                            style={s.button}
                            disabled={!text}
                            onPress={(event) => save(Number(text), event, close)}
                        />
                    </View>
                </>
            )}
        </Sheet>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, radius, sheetRadius }) => ({
    sheet: {
        paddingTop: 22,
        paddingHorizontal: 20,
        backgroundColor: colors.sheet,
        borderTopLeftRadius: sheetRadius,
        borderTopRightRadius: sheetRadius,
        borderTopWidth: radius ? 0 : 1,
        borderTopColor: colors.accent,
    },

    name: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: 18,
        lineHeight: 23,
    },

    row: {
        height: 80,
        flexDirection: "row",
        alignItems: "baseline",
        gap: 6,
        marginTop: 16,
    },

    number: {
        color: colors.text,
        fontFamily: fonts.heavy,
        fontSize: sizes.typed,
        letterSpacing: sizes.typed * -0.04,
        paddingRight: 8, // for the cursor
    },

    hidden: {
        opacity: 0,
    },

    field: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        paddingLeft: 0,
        paddingVertical: 0,
        outlineStyle: "none", // web only
    },

    goal: {
        flexShrink: 1,
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 17,
        lineHeight: 20,
    },

    buttons: {
        flexDirection: "row",
        gap: 10,
        marginTop: 12,
    },

    button: {
        flex: 1,
        height: 58,
        paddingHorizontal: 10,
    },

    allDone: {
        backgroundColor: "transparent",
        borderWidth: 1,
        paddingHorizontal: 9, // with the border it is as wide as Save
    },

    // the page doesn't show between the sheet and the keyboard while they move
    under: {
        position: "absolute",
        bottom: -400,
        left: 0,
        right: 0,
        height: 400,
        backgroundColor: colors.sheet,
    },
}));
