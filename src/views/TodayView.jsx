import { View, Text, StyleSheet, ScrollView } from "react-native";
import HabitCard from "../components/HabitCard";
import { useHabits } from "../context/HabitContext";
import { today } from "../utils/date";
import { useMemo } from "react";
import { colors } from "../theme";

export default function TodayView({
    dateRange = "today",
    showType = "all",
    filterStatus = "all",
    sortBy = "time",
    sortDirection = "desc",
    customDate = new Date(),
}) {
    const { habits, deleteHabit } = useHabits();

    let targetDateStr = today();
    if (dateRange === 'custom' && customDate) {
        targetDateStr = customDate.toISOString().slice(0, 10);
    } else if (dateRange === 'yesterday') {
        const y = new Date(); y.setDate(y.getDate() - 1);
        targetDateStr = y.toISOString().slice(0, 10);
    }

    // Generate the 2 tiers based on targetDateStr
    const { created, others } = useMemo(() => {
        let createdHabits = [];
        let otherHabits = [];

        // 1. Filter logic based on Show Type and Filter Status
        const filtered = habits.filter(h => {
            const isCompletedOnDate = (h.completions || []).some(
                c => c.date.startsWith(targetDateStr) && c.completed
            );
            const isCreatedOnDate = h.created_at?.slice(0, 10) === targetDateStr;

            // Only apply "Completed / Uncompleted" filter if NOT "all"
            if (filterStatus === 'completed' && !isCompletedOnDate) return false;
            if (filterStatus === 'uncompleted' && isCompletedOnDate) return false;

            // If Show is 'today', only show completed on this date
            if (showType === 'today' && !isCompletedOnDate) return false;

            return true;
        });

        // 2. Split them into 2 tiers (Created vs Everything Else)
        filtered.forEach(h => {
            const isCreatedOnDate = h.created_at?.slice(0, 10) === targetDateStr;
            if (isCreatedOnDate) {
                createdHabits.push(h);
            } else {
                otherHabits.push(h);
            }
        });

        // 3. Apply Sorting to both tiers
        const sortList = (list) => {
            if (sortBy === "name") {
                return list.sort((a, b) =>
                    sortDirection === "asc"
                        ? a.name.localeCompare(b.name)
                        : b.name.localeCompare(a.name)
                );
            } else if (sortBy === "time") {
                return list.sort((a, b) => {
                    const aDate = a.last_completed_at ? new Date(a.last_completed_at) : null;
                    const bDate = b.last_completed_at ? new Date(b.last_completed_at) : null;
                    if (!aDate && !bDate) return 0;
                    if (!aDate) return 1;
                    if (!bDate) return -1;
                    return sortDirection === "asc"
                        ? aDate.getTime() - bDate.getTime()
                        : bDate.getTime() - aDate.getTime();
                });
            }
            return list;
        };

        return {
            created: sortList(createdHabits),
            others: sortList(otherHabits),
        };
    }, [habits, dateRange, showType, filterStatus, sortBy, sortDirection, customDate]);

    // Helper for divider text
    const getTargetDateLabel = () => {
        if (dateRange === 'today') return "Today";
        if (dateRange === 'yesterday') return "Yesterday";
        if (dateRange === 'custom' && customDate) {
            const d = customDate;
            const month = d.toLocaleString('default', { month: 'short' });
            return `${month} ${d.getDate()}, ${d.getFullYear()}`;
        }
        return "Selected Date";
    };

    const checkDateStr = dateRange === 'custom' && customDate
        ? customDate.toISOString().slice(0, 10)
        : today();

    if (created.length === 0 && others.length === 0) {
        return (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
                <Text style={{ color: colors.muted, fontSize: 16 }}>No habits found for this view.</Text>
            </View>
        );
    }

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContainer}>

            {created.length > 0 && (
                <View style={s.section}>
                    {created.map((h) => (
                        <View key={h.id} style={s.row}>
                            <HabitCard habit={h} onDelete={() => deleteHabit(h.id)} checkDateStr={checkDateStr} />
                        </View>
                    ))}
                </View>
            )}

            <View style={s.dividerContainer}>
                <View style={s.dividerLine} />
                <Text style={s.dividerText}>{getTargetDateLabel()}</Text>
                <View style={s.dividerLine} />
            </View>

            {others.length > 0 && (
                <View style={s.section}>
                    {others.map((h) => (
                        <View key={h.id} style={s.row}>
                            <HabitCard habit={h} onDelete={() => deleteHabit(h.id)} checkDateStr={checkDateStr} />
                        </View>
                    ))}
                </View>
            )}

            <View style={{ height: 120 }} />

        </ScrollView>
    );
}

const s = StyleSheet.create({
    scrollContainer: {
        paddingTop: 10,
    },

    section: {
        marginBottom: 10,
    },

    row: {
        flexDirection: "row",
        marginHorizontal: 20,
        marginBottom: 12,
    },

    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 20,
        marginBottom: 20,
        marginTop: 0,
    },

    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: colors.borderSoft,
    },

    dividerText: {
        marginHorizontal: 12,
        color: colors.muted,
        fontSize: 12,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
});
// hi.