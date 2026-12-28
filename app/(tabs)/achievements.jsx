import { useCallback, useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Screen from "../../src/components/Screen";
import PageState from "../../src/components/PageState";
import Dots from "../../src/components/Dots";
import Heading from "../../src/components/Heading";
import Text from "../../src/components/Text";
import { useParts } from "../../src/components/parts";
import api from "../../src/api/api";
import { awards as details } from "../../src/data/awards";
import { useLook } from "../../src/context/LookContext";
import { createStyles } from "../../src/utils/createStyles";
import { withComma } from "../../src/utils/numbers";

const GAP = 10;

function AwardIcon({ id, size, earned }) {
    const { colors } = useLook().look;
    const s = useStyles();

    return (
        <View style={[s.circle, { width: size, height: size }, earned && s.circleEarned]}>
            <MaterialCommunityIcons
                name={details[id].icon}
                size={size * 0.54}
                color={earned ? colors.selectedText : colors.muted}
            />
        </View>
    );
}

function NextAward({ award }) {
    const { colors } = useLook().look;
    const s = useStyles();
    const count = award.goal > 30 ? 20 : award.goal; // one dot per day or hour, or 20 dots for a bigger goal
    const filled = Math.floor((award.progress / award.goal) * count);

    return (
        <View style={[s.card, s.next]}>
            <View style={s.nextRow}>
                <AwardIcon id={award.id} size={56} />
                <View style={s.info}>
                    <Text style={s.text}>Next award</Text>
                    <Text style={s.nextTitle}>{award.title}</Text>
                </View>
                <Text style={s.nextProgress}>
                    {withComma(award.progress)}<Text style={s.nextGoal}>/{withComma(award.goal)}</Text>
                </Text>
            </View>
            <Dots colors={Array.from({ length: count }, (_, i) => (i < filled ? colors.accent : colors.faint))} />
        </View>
    );
}

export default function Awards() {
    const s = useStyles();
    const { PageTop } = useParts();
    const { width } = useWindowDimensions();
    const [awards, setAwards] = useState(null);
    const [error, setError] = useState(false);

    const load = async () => {
        setError(false);
        try {
            const response = await api.get("/achievements");
            setAwards(response.data.data);
        } catch (error) {
            console.log("Awards error:", error.response?.data || error.message);
            setError(true);
        }
    };

    useFocusEffect(useCallback(() => { load(); }, []));

    const earned = awards?.filter((award) => award.unlocked_at) || [];
    const locked = awards?.filter((award) => !award.unlocked_at) || [];
    const [next, ...others] = locked.sort((a, b) => b.progress / b.goal - a.progress / a.goal);
    const tileWidth = Math.floor((width - 40 - GAP * 2) / 3);

    return (
        <Screen top={<PageTop title="Awards" command="awards" />}>
            {!awards ? (
                <PageState loading={!error} error={error} onRetry={load} name="awards" />
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    {next && <NextAward award={next} />}

                    <Heading style={!next && s.firstHeading}>Earned, {earned.length} of {awards.length}</Heading>
                    {earned.length === 0 && (
                        <Text style={s.text}>Nothing yet. Your first check-off earns the first award.</Text>
                    )}
                    <View style={s.tiles}>
                        {earned.map((award) => (
                            <View key={award.id} style={[s.card, s.tile, { width: tileWidth }]}>
                                <AwardIcon id={award.id} size={54} earned />
                                <Text style={s.tileTitle}>{award.title}</Text>
                                <Text style={s.tileText}>{details[award.id].text}</Text>
                            </View>
                        ))}
                    </View>

                    {others.length > 0 && (
                        <>
                            <Heading>Still locked</Heading>
                            <View style={s.card}>
                                {others.map((award, i) => (
                                    <View key={award.id} style={[s.lockedRow, i > 0 && s.line]}>
                                        <AwardIcon id={award.id} size={40} />
                                        <View style={s.info}>
                                            <Text style={s.lockedTitle}>{award.title}</Text>
                                            <Text style={s.lockedText}>{details[award.id].text}</Text>
                                        </View>
                                        <Text style={s.lockedProgress}>{withComma(award.progress)}/{withComma(award.goal)}</Text>
                                    </View>
                                ))}
                            </View>
                        </>
                    )}
                </ScrollView>
            )}
        </Screen>
    );
}

const useStyles = createStyles(({ colors, fonts, sizes, card, circle, contentTop, tabSpace }) => ({
    content: {
        paddingHorizontal: 20,
        paddingTop: contentTop,
        paddingBottom: tabSpace
    },

    card,

    circle: {
        alignItems: "center",
        justifyContent: "center",
        borderRadius: circle,
        backgroundColor: colors.faint,
    },

    circleEarned: {
        backgroundColor: colors.selected,
    },

    info: {
        flex: 1,
    },

    text: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 14,
        lineHeight: 18,
    },

    next: {
        padding: 16,
        gap: 14,
    },

    nextRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
    },

    nextTitle: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.award,
        lineHeight: 26,
    },

    nextProgress: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.progress,
        letterSpacing: -1,
    },

    nextGoal: {
        color: colors.muted,
        fontSize: 16,
        letterSpacing: 0,
    },

    firstHeading: {
        marginTop: 0,
    },

    tiles: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: GAP,
    },

    tile: {
        minHeight: 168,
        alignItems: "center",
        paddingHorizontal: sizes.tileSpace,
        paddingVertical: 16,
    },

    tileTitle: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.name,
        lineHeight: 19,
        textAlign: "center",
        marginTop: 10,
    },

    tileText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 13,
        lineHeight: 17,
        textAlign: "center",
        marginTop: 3,
    },

    lockedRow: {
        height: 70,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingHorizontal: 16,
    },

    line: {
        height: 71,
        borderTopWidth: 1,
        borderTopColor: colors.line,
    },

    lockedTitle: {
        color: colors.text,
        fontFamily: fonts.bold,
        fontSize: sizes.row,
        lineHeight: 21,
    },

    lockedText: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: sizes.small,
        lineHeight: 18,
    },

    lockedProgress: {
        color: colors.muted,
        fontFamily: fonts.regular,
        fontSize: 16,
    },
}));
