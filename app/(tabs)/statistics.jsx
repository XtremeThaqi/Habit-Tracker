import { useMemo, useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableWithoutFeedback } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Circle, Text as SvgText, Defs, LinearGradient as SvgGradient, Stop, Line } from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Screen from "../../src/components/Screen";
import Heatmap from "../../src/components/Heatmap";
import { colors } from "../../src/theme";
import { useHabits } from "../../src/context/HabitContext";
import { today } from "../../src/utils/date";

export default function Statistics() {
    const { habits } = useHabits();

    const total = habits.reduce((sum, h) => sum + (h.total || 0), 0);
    const doneToday = habits.filter(h => h.completions?.some(c => c.date.startsWith(today()) && c.completed)).length;
    const streak = Math.max(0, ...habits.map(h => h.streak || 0));
    const longest = Math.max(0, ...habits.map(h => h.longest || h.streak || 0));

    const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const chartData = useMemo(() => {
        const data = [];
        const todayStr = today();
        const todayDate = new Date(todayStr + 'T00:00:00');
        const dayOfWeek = todayDate.getDay();

        const startOfWeek = new Date(todayDate);
        startOfWeek.setDate(todayDate.getDate() - dayOfWeek);

        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            const dStr = d.toISOString().slice(0, 10);

            let completed = 0;
            habits.forEach(h => {
                if ((h.completions || []).some(c => c.date.startsWith(dStr) && c.completed)) {
                    completed++;
                }
            });

            const percentage = habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0;
            data.push({ label: dayMap[i], value: percentage, date: dStr });
        }
        return data;
    }, [habits]);

    const CHART_WIDTH = 340;
    const CHART_HEIGHT = 160;
    const PADDING = { left: 44, right: 20, top: 20, bottom: 30 };

    const yLabels = [0, 25, 50, 75, 100];
    const yScale = (value) => PADDING.top + (1 - (value / 100)) * (CHART_HEIGHT - PADDING.top - PADDING.bottom);

    const { path, points } = useMemo(() => {
        const xScale = (index) => PADDING.left + (index / (chartData.length - 1)) * (CHART_WIDTH - PADDING.left - PADDING.right);

        const pts = chartData.map((d, i) => ({
            x: xScale(i),
            y: yScale(d.value),
        }));

        const catmullRomToBezier = (points) => {
            if (points.length < 2) return "";
            let path = `M${points[0].x},${points[0].y}`;
            for (let i = 0; i < points.length - 1; i++) {
                const p0 = points[i === 0 ? 0 : i - 1];
                const p1 = points[i];
                const p2 = points[i + 1];
                const p3 = points[i + 2 >= points.length ? points.length - 1 : i + 2];
                const cp1x = p1.x + (p2.x - p0.x) / 6;
                const cp1y = p1.y + (p2.y - p0.y) / 6;
                const cp2x = p2.x - (p3.x - p1.x) / 6;
                const cp2y = p2.y - (p3.y - p1.y) / 6;
                path += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
            }
            return path;
        };

        const linePath = catmullRomToBezier(pts);
        return { path: linePath, points: pts };
    }, [chartData]);

    const [activePoint, setActivePoint] = useState(null);
    const hasData = habits.length > 0 && chartData.length > 0;

    const getHistory = (habit) => {
        return Object.fromEntries(
            (habit.completions || []).map(c => [
                c.date.slice(0, 10),
                c.completed
            ])
        );
    };

    return (
        <Screen style={s.listContainer}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
                <View style={s.head}>
                    <Text style={s.title}>Statistics</Text>
                </View>

                <View style={s.grid}>
                    <Stat n={`${doneToday}/${habits.length}`} t="Today" />
                    <Stat n={streak} t="Current streak" />
                    <Stat n={longest} t="Best streak" />
                    <Stat n={total} t="Completions" />
                </View>

                <View style={s.chartSection}>
                    <Text style={s.sectionTitle}>Completion trend</Text>
                    <View style={s.chartCard}>
                        <View style={s.chartWrapper}>
                            {hasData ? (
                                <Svg width={CHART_WIDTH} height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
                                    <Defs>
                                        <SvgGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                                            <Stop offset="0%" stopColor={colors.orange} stopOpacity="0.4" />
                                            <Stop offset="100%" stopColor={colors.card} stopOpacity="0.0" />
                                        </SvgGradient>
                                    </Defs>

                                    {yLabels.map((val, i) => {
                                        const y = yScale(val);
                                        return (
                                            <View key={i}>
                                                <Line
                                                    x1={PADDING.left - 4}
                                                    y1={y}
                                                    x2={CHART_WIDTH - PADDING.right}
                                                    y2={y}
                                                    stroke={colors.borderSoft}
                                                    strokeWidth="1"
                                                    strokeDasharray="4"
                                                    strokeOpacity={0.6}
                                                />
                                                <SvgText
                                                    x={PADDING.left - 35}
                                                    y={y + 4}
                                                    textAnchor="start"
                                                    fill={colors.muted}
                                                    fontSize={10}
                                                    fontWeight="700"
                                                >
                                                    {val}%
                                                </SvgText>
                                            </View>
                                        );
                                    })}

                                    {path && <Path d={path + ` L${points[points.length - 1].x},${CHART_HEIGHT - PADDING.bottom + 2} L${points[0].x},${CHART_HEIGHT - PADDING.bottom + 2} Z`} fill="url(#areaGradient)" stroke="none" />}
                                    {path && <Path d={path} fill="none" stroke={colors.orange} strokeWidth={3} />}

                                    {points.map((p, i) => (
                                        <TouchableWithoutFeedback key={i} onPress={() => setActivePoint(activePoint === i ? null : i)}>
                                            <View style={{ position: 'absolute', left: p.x - 16, top: p.y - 16, width: 32, height: 32, justifyContent: 'center', alignItems: 'center' }}>
                                                <Circle cx={16} cy={16} r={12} fill={colors.orange} opacity={0.15} />
                                                <Circle cx={16} cy={16} r={6} fill="#FFFFFF" stroke={colors.orange} strokeWidth={2} />
                                            </View>
                                        </TouchableWithoutFeedback>
                                    ))}

                                    {chartData.map((d, i) => {
                                        const x = PADDING.left + (i / (chartData.length - 1)) * (CHART_WIDTH - PADDING.left - PADDING.right);
                                        return (
                                            <SvgText key={i} x={x} y={CHART_HEIGHT - 4} textAnchor="middle" fill={colors.muted} fontSize={11} fontWeight="700">
                                                {d.label}
                                            </SvgText>
                                        );
                                    })}

                                    {activePoint !== null && chartData[activePoint] && (
                                        <>
                                            <View style={{ position: 'absolute', left: points[activePoint].x - 30, top: points[activePoint].y - 48, width: 60, height: 30, backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, justifyContent: 'center', alignItems: 'center' }}>
                                                <SvgText fill={colors.text} fontSize={14} fontWeight="800" textAnchor="middle" x={30} y={20}>
                                                    {chartData[activePoint].value}%
                                                </SvgText>
                                            </View>
                                            <Circle cx={points[activePoint].x} cy={points[activePoint].y} r={10} fill="#FFFFFF" stroke={colors.orange} strokeWidth={4} />
                                        </>
                                    )}
                                </Svg>
                            ) : (
                                <Text style={s.none}>Create a habit to see stats.</Text>
                            )}
                        </View>
                    </View>
                </View>

                <View style={s.section}>
                    <Text style={s.sectionTitle}>Last 30 days</Text>
                    <View style={s.chart}>
                        {hasData ? (
                            habits.map(h => (
                                <View key={h.id} style={s.row}>
                                    <Text style={s.label}>
                                        <MaterialCommunityIcons name={h.emoji || "star-outline"} size={24} color={colors.text} /> {h.name}
                                    </Text>
                                    <Heatmap history={getHistory(h)} />
                                </View>
                            ))
                        ) : (
                            <Text style={s.none}>Your activity will appear here.</Text>
                        )}
                    </View>
                </View>
            </ScrollView>
        </Screen>
    );
}

function Stat({ n, t }) {
    return (
        <View style={s.stat}>
            <Text style={s.number}>{n}</Text>
            <Text style={s.statText}>{t}</Text>
        </View>
    );
}
const s = StyleSheet.create({
    listContainer: {
        flex: 1,
        paddingBottom: 52,
    },
    head: {
        padding: 20,
        paddingVertical: 12,
    },
    title: {
        color: colors.text,
        fontSize: 32,
        fontWeight: "800",
    },
    grid: {
        paddingHorizontal: 20,
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    stat: {
        width: "48%",
        backgroundColor: colors.card,
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    number: {
        color: colors.text,
        fontSize: 26,
        fontWeight: "800",
    },
    statText: {
        color: colors.muted,
        fontSize: 12,
    },
    chartSection: {
        paddingHorizontal: 20,
        marginTop: 20,
    },
    chartCard: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    chartWrapper: {
        alignItems: 'center',
        width: '100%',
    },
    section: {
        padding: 20,
    },
    sectionTitle: {
        color: colors.text,
        fontSize: 19,
        fontWeight: "700",
        marginBottom: 12,
    },
    chart: {
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    row: {
        marginBottom: 22,
    },
    label: {
        color: colors.text,
        fontWeight: "600",
        marginBottom: 5,
        fontSize: 16,
    },
    heatmapSummary: {
        color: colors.muted,
        fontSize: 12,
        fontWeight: "600",
        marginTop: 6,
        marginBottom: 4,
    },
    none: {
        color: colors.muted,
        fontSize: 16,
        fontWeight: "700",
        textAlign: "center",
        padding: 30,
    },
});