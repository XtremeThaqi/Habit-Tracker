import { FlatList, View, Text, StyleSheet } from "react-native";
import HabitCard from "../components/HabitCard";
import { useHabits, today } from "../context/HabitContext";
import { useMemo } from "react";
import { colors } from "../theme"

export default function TodayView({
    dateRange,
    showType,
    filterStatus,
    sortBy,
    sortDirection,
    customDate,
}) {
    const { habits, deleteHabit } = useHabits();

    const processedHabits = useMemo(() => {
        let processed = [...habits];
        const todayStr = today();

        if (filterStatus === 'completed') {
            processed = processed.filter(h =>
                (h.completions || []).some(c => c.date.startsWith(todayStr) && c.completed)
            );
        } else if (filterStatus === 'uncompleted') {
            processed = processed.filter(h =>
                !(h.completions || []).some(c => c.date.startsWith(todayStr) && c.completed)
            );
        }

        if (showType === 'today') {
            processed = processed.filter(h =>
                (h.completions || []).some(c => c.date.startsWith(todayStr) && c.completed)
            );
        }

        if (dateRange !== 'today') {
            if (dateRange === 'yesterday') {
                const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
                const yStr = yesterday.toISOString().slice(0, 10);
                processed = processed.filter(h =>
                    (h.completions || []).some(c => c.date.startsWith(yStr) && c.completed)
                );
            } else if (dateRange === 'custom' && customDate) {
                const cStr = customDate.toISOString().slice(0, 10);
                processed = processed.filter(h =>
                    (h.completions || []).some(c => c.date.startsWith(cStr) && c.completed)
                );
            } else if (dateRange === 'last7') {
                const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
                const weekStr = weekAgo.toISOString().slice(0, 10);
                processed = processed.filter(h =>
                    (h.completions || []).some(c => c.date >= weekStr && c.completed)
                );
            } else if (dateRange === 'last30') {
                const monthAgo = new Date(); monthAgo.setDate(monthAgo.getDate() - 30);
                const monthStr = monthAgo.toISOString().slice(0, 10);
                processed = processed.filter(h =>
                    (h.completions || []).some(c => c.date >= monthStr && c.completed)
                );
            }
        }

        if (sortBy === "name") {
            processed.sort((a, b) =>
                sortDirection === "asc"
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name)
            );
        }

        return processed;
    }, [habits, dateRange, showType, filterStatus, sortBy, customDate]);

    const getCheckDateStr = () => {
        if (dateRange === 'custom') return customDate.toISOString().slice(0, 10);
        if (dateRange === 'yesterday') {
            const y = new Date(); y.setDate(y.getDate() - 1); return y.toISOString().slice(0, 10);
        }
        return today();
    };

    const checkDateStr = getCheckDateStr();

    return (
        <FlatList
            data={processedHabits}
            keyExtractor={item => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.list}
            renderItem={({ item }) => (
                <View style={s.row}>
                    <HabitCard
                        habit={item}
                        onDelete={() => deleteHabit(item.id)}
                        checkDateStr={checkDateStr}
                    />
                </View>
            )}
            ListEmptyComponent={
                <View style={{ alignItems: 'center', marginTop: 40 }}>
                    <Text style={{ color: colors.muted, fontSize: 16 }}>No habits match this filter.</Text>
                </View>
            }
        />
    );
}

const s = StyleSheet.create({
    list: { paddingTop: 10, paddingBottom: 120 },
    row: { flexDirection: "row", marginHorizontal: 20, marginBottom: 12 },
});
// hi.