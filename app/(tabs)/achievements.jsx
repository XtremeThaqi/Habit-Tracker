import { useCallback, useState } from "react";
import { View, Text, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Screen from "../../src/components/Screen";
import PageState from "../../src/components/PageState";
import api from "../../src/api/api";
import { awards as details } from "../../src/data/awards";
import { colors } from "../../src/theme";

const GAP = 10;

function AwardIcon({ id, size, earned }) {
    return (
        <View style={[s.circle, { width: size, height: size }, earned && s.circleEarned]}>
            <MaterialCommunityIcons
                name={details[id].icon}
                size={size === 52 ? 28 : 22}
                color={earned ? colors.orange : colors.muted}
            />
        </View>
    );
}

function NextAward({ award }) {
    return (
        <View style={[s.card, s.next]}>
            <AwardIcon id={award.id} size={52} />
            <View style={s.info}>
                <Text style={s.small}>Next award</Text>
                <View style={s.nextRow}>
                    <Text style={s.nextTitle} numberOfLines={1}>{award.title}</Text>
                    <Text style={s.progress}>
                        {award.progress} / {award.goal}{award.type === "total" ? "" : " days"}
                    </Text>
                </View>
                <View style={s.bar}>
                    <View style={[s.barFill, { width: `${(award.progress / award.goal) * 100}%` }]} />
                </View>
            </View>
        </View>
    );
}

export default function Awards() {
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
        <Screen>
            <Text style={s.title}>Awards</Text>

            {!awards ? (
                <PageState loading={!error} error={error} onRetry={load} name="awards" />
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
                    {next && <NextAward award={next} />}

                    <Text style={[s.heading, !next && s.firstHeading]}>
                        Earned, {earned.length} of {awards.length}
                    </Text>
                    {earned.length === 0 && (
                        <Text style={s.nothing}>Nothing yet. Your first check-off earns the first award.</Text>
                    )}
                    <View style={s.tiles}>
                        {earned.map((award) => (
                            <View key={award.id} style={[s.card, s.tile, { width: tileWidth }]}>
                                <AwardIcon id={award.id} size={52} earned />
                                <Text style={s.tileTitle}>{award.title}</Text>
                                <Text style={s.tileText}>{details[award.id].text}</Text>
                            </View>
                        ))}
                    </View>

                    {others.length > 0 && (
                        <>
                            <Text style={s.heading}>Still locked</Text>
                            <View style={s.card}>
                                {others.map((award, i) => (
                                    <View key={award.id} style={[s.lockedRow, i > 0 && s.line]}>
                                        <AwardIcon id={award.id} size={40} />
                                        <View style={s.info}>
                                            <Text style={s.lockedTitle}>{award.title}</Text>
                                            <Text style={s.small}>{details[award.id].text}</Text>
                                        </View>
                                        <Text style={s.progress}>{award.progress} / {award.goal}</Text>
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

const s = StyleSheet.create({
    title: {
        color: colors.text,
        fontSize: 34,
        fontWeight: "800",
        lineHeight: 46,
        letterSpacing: -1,
        paddingHorizontal: 20,
        paddingVertical: 10,
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 4,
        paddingBottom: 110, // space for the floating tab bar
    },

    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border,
    },

    circle: {
        borderRadius: 26,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.cardSecondary,
    },

    circleEarned: {
        backgroundColor: colors.orangeSoft,
    },

    info: {
        flex: 1,
    },

    small: {
        color: colors.muted,
        fontSize: 13,
    },

    progress: {
        color: colors.muted,
        fontSize: 14,
    },

    next: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        paddingHorizontal: 16,
        paddingVertical: 18,
    },

    nextRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    nextTitle: {
        flex: 1,
        color: colors.text,
        fontSize: 17,
        fontWeight: "600",
        marginRight: 12,
    },

    bar: {
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.barTrack,
        marginTop: 12,
        overflow: "hidden",
    },

    barFill: {
        height: "100%",
        borderRadius: 3,
        backgroundColor: colors.orange,
    },

    heading: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
        marginTop: 26,
        marginBottom: 11,
    },

    firstHeading: {
        marginTop: 4,
    },

    nothing: {
        color: colors.muted,
        fontSize: 14,
        lineHeight: 20,
    },

    tiles: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: GAP,
    },

    tile: {
        minHeight: 160,
        alignItems: "center",
        paddingHorizontal: 6,
        paddingVertical: 18,
    },

    tileTitle: {
        color: colors.text,
        fontSize: 14,
        fontWeight: "600",
        textAlign: "center",
        marginTop: 10,
    },

    tileText: {
        color: colors.muted,
        fontSize: 12,
        textAlign: "center",
        marginTop: 2,
    },

    lockedRow: {
        height: 73,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingHorizontal: 16,
    },

    line: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },

    lockedTitle: {
        color: colors.text,
        fontSize: 16,
        fontWeight: "600",
    },
});
