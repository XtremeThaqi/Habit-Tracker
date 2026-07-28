import { useState } from "react";
import { View, Text, Pressable, StyleSheet, Modal, TouchableWithoutFeedback, ScrollView } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import Screen from "../../src/components/Screen";
import { colors } from "../../src/theme";
import TodayView from "../../src/views/TodayView";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function Home() {
    const [dateRange, setDateRange] = useState('today');
    const [showType, setShowType] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('time');
    const [sortDirection, setSortDirection] = useState('desc');
    const [menuVisible, setMenuVisible] = useState(false);

    const [customDate, setCustomDate] = useState(new Date());
    const [calendarVisible, setCalendarVisible] = useState(false);
    const [calMonth, setCalMonth] = useState(new Date().getMonth());
    const [calYear, setCalYear] = useState(new Date().getFullYear());

    const generateCalendarDays = (year, month) => {
        const first = new Date(year, month, 1);
        const last = new Date(year, month + 1, 0);
        let offset = first.getDay();
        offset = offset === 0 ? 6 : offset - 1;
        const days = [];
        for (let i = 0; i < offset; i++) days.push(null);
        for (let i = 1; i <= last.getDate(); i++) days.push(i);
        return days;
    };

    const handleDateSelect = (day) => {
        if (!day) return;
        const newDate = new Date(calYear, calMonth, day);
        setCustomDate(newDate);
        setDateRange('custom');
        setCalendarVisible(false);
        setMenuVisible(false);
    };

    const changeCalendarMonth = (delta) => {
        let newMonth = calMonth + delta;
        let newYear = calYear;
        if (newMonth > 11) { newMonth = 0; newYear++; }
        if (newMonth < 0) { newMonth = 11; newYear--; }
        setCalMonth(newMonth);
        setCalYear(newYear);
    };

    return (
        <Screen>
            <View style={s.headerRow}>
                <View style={s.leftGroup}>
                    <Text style={s.kicker}>YOUR ROUTINES</Text>
                    <Text style={s.title}>Habits</Text>
                </View>
                <View style={s.rightGroup}>
                    <Pressable
                        style={s.rightButtons}
                        onPress={() => setMenuVisible(!menuVisible)}
                    >
                        <Ionicons name="ellipsis-horizontal" size={28} color={colors.text} />
                    </Pressable>
                    <Pressable style={s.rightButtons} onPress={() => router.push("/create")}>
                        <Ionicons name="add" size={28} color={colors.text} />
                    </Pressable>
                </View>
            </View>

            <Modal transparent visible={menuVisible} animationType="fade" onRequestClose={() => setMenuVisible(false)}>
                <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
                    <View style={s.menuOverlay}>
                        <View style={s.menuContainer}>
                            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.menuScrollContent}>
                                <Text style={s.menuSectionTitle}>Date</Text>
                                <Pressable style={s.menuItem} onPress={() => { setDateRange('today'); setMenuVisible(false); }}>
                                    {dateRange === 'today' && <Ionicons name="checkmark" size={20} color={colors.text} style={s.checkMark} />}
                                    {dateRange !== 'today' && <View style={s.checkMarkEmpty} />}
                                    <Text style={s.menuItemText}>Today</Text>
                                </Pressable>

                                {/* FIXED: Re-enabled `setCalendarVisible` to ensure it pops up */}
                                <Pressable style={s.menuItem} onPress={() => setCalendarVisible(true)}>
                                    {dateRange === 'custom' && <Ionicons name="checkmark" size={20} color={colors.text} style={s.checkMark} />}
                                    {dateRange !== 'custom' && <View style={s.checkMarkEmpty} />}
                                    <Text style={s.menuItemText}>Select Date</Text>
                                </Pressable>

                                <View style={s.divider} />

                                <Text style={s.menuSectionTitle}>Filter</Text>
                                <Pressable style={s.menuItem} onPress={() => { setFilterStatus('uncompleted'); setMenuVisible(false); }}>
                                    {filterStatus === 'uncompleted' && <Ionicons name="checkmark" size={20} color={colors.text} style={s.checkMark} />}
                                    {filterStatus !== 'uncompleted' && <View style={s.checkMarkEmpty} />}
                                    <Text style={s.menuItemText}>Uncompleted</Text>
                                </Pressable>
                                <Pressable style={s.menuItem} onPress={() => { setFilterStatus('completed'); setMenuVisible(false); }}>
                                    {filterStatus === 'completed' && <Ionicons name="checkmark" size={20} color={colors.text} style={s.checkMark} />}
                                    {filterStatus !== 'completed' && <View style={s.checkMarkEmpty} />}
                                    <Text style={s.menuItemText}>Completed</Text>
                                </Pressable>
                                <Pressable style={s.menuItem} onPress={() => { setFilterStatus('all'); setMenuVisible(false); }}>
                                    {filterStatus === 'all' && <Ionicons name="checkmark" size={20} color={colors.text} style={s.checkMark} />}
                                    {filterStatus !== 'all' && <View style={s.checkMarkEmpty} />}
                                    <Text style={s.menuItemText}>All</Text>
                                </Pressable>

                                <View style={s.divider} />

                                <Text style={s.menuSectionTitle}>Sort</Text>
                                <Pressable style={s.menuItem} onPress={() => { setSortBy('time'); setMenuVisible(false); }}>
                                    {sortBy === 'time' && <Ionicons name="checkmark" size={20} color={colors.text} style={s.checkMark} />}
                                    {sortBy !== 'time' && <View style={s.checkMarkEmpty} />}
                                    <Text style={s.menuItemText}>Time of completion</Text>
                                </Pressable>
                                <Pressable style={s.menuItem} onPress={() => { setSortBy('name'); setMenuVisible(false); }}>
                                    {sortBy === 'name' && <Ionicons name="checkmark" size={20} color={colors.text} style={s.checkMark} />}
                                    {sortBy !== 'name' && <View style={s.checkMarkEmpty} />}
                                    <Text style={s.menuItemText}>Name</Text>
                                </Pressable>
                            </ScrollView>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <Modal transparent visible={calendarVisible} animationType="slide" onRequestClose={() => setCalendarVisible(false)}>
                <TouchableWithoutFeedback onPress={() => setCalendarVisible(false)}>
                    <View style={s.calOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={s.calContainer}>
                                <View style={s.calHeader}>
                                    <Pressable onPress={() => setCalendarVisible(false)}>
                                        <Ionicons name="close" size={28} color={colors.text} />
                                    </Pressable>
                                    <Text style={s.calTitle}>Select Date</Text>
                                    <View style={{ width: 28 }} />
                                </View>

                                <View style={s.calMonthNav}>
                                    <Text style={s.calMonthText}>{MONTHS[calMonth]} {calYear} <Ionicons name="chevron-forward" size={14} color={colors.text} /></Text>
                                    <View style={{ flexDirection: 'row', gap: 16 }}>
                                        <Pressable onPress={() => changeCalendarMonth(-1)}><Ionicons name="chevron-back" size={24} color={colors.text} /></Pressable>
                                        <Pressable onPress={() => changeCalendarMonth(1)}><Ionicons name="chevron-forward" size={24} color={colors.text} /></Pressable>
                                    </View>
                                </View>

                                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.calGrid}>
                                    {WEEKDAYS.map(d => <Text key={d} style={s.calWeekday}>{d}</Text>)}
                                    {generateCalendarDays(calYear, calMonth).map((day, i) => (
                                        <Pressable key={i} style={[s.calDay, day === customDate.getDate() && calMonth === customDate.getMonth() && calYear === customDate.getFullYear() && s.calDaySelected]} onPress={() => handleDateSelect(day)}>
                                            <Text style={[s.calDayText, day === customDate.getDate() && calMonth === customDate.getMonth() && calYear === customDate.getFullYear() && s.calDayTextSelected]}>{day}</Text>
                                        </Pressable>
                                    ))}
                                </ScrollView>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <View style={s.listContainer}>
                <TodayView
                    dateRange={dateRange}
                    showType={showType}
                    filterStatus={filterStatus}
                    sortBy={sortBy}
                    sortDirection={sortDirection}
                    customDate={customDate}
                />
            </View>
        </Screen>
    );
}

const s = StyleSheet.create({
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 16,
        zIndex: 10,
    },

    leftGroup: { flex: 1 },
    kicker: { color: colors.accent, fontWeight: "800", fontSize: 11, letterSpacing: 1 },
    title: { color: colors.text, fontSize: 34, fontWeight: "800", letterSpacing: -1 },
    rightGroup: { flexDirection: "row", alignItems: "center", gap: 12 },
    rightButtons: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card,
        borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", zIndex: 2
    },
    listContainer: { flex: 1 },

    menuOverlay: {
        position: 'absolute', top: 120, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center',
    },
    menuContainer: {
        width: '65%', maxHeight: '65%', backgroundColor: colors.card, borderRadius: 26,
        paddingHorizontal: 20, paddingVertical: 10, paddingBottom: 10,
        shadowOpacity: 0.5, shadowRadius: 30, elevation: 20,
    },
    menuScrollContent: { paddingBottom: 10 },
    menuSectionTitle: { color: '#8E8E93', fontSize: 13, fontWeight: "600", marginTop: 10, marginBottom: 6 },
    menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
    checkMark: { marginRight: 16 },
    checkMarkEmpty: { width: 20, marginRight: 16 },
    menuItemText: { color: '#FFFFFF', fontSize: 17, fontWeight: "400" },
    divider: { height: 1, backgroundColor: '#38383A', marginVertical: 6 },

    calOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    calContainer: {
        height: '45%', width: '100%', backgroundColor: '#1C1C1E',
        borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20,
    },
    calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    calTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: "700" },
    calMonthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    calMonthText: { color: '#FFFFFF', fontSize: 20, fontWeight: "600" },
    calGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingBottom: 20 },
    calWeekday: { width: '14.28%', textAlign: 'center', color: '#8E8E93', fontSize: 13, fontWeight: '600', marginBottom: 16 },
    calDay: { width: '14.28%', height: 46, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
    calDaySelected: { backgroundColor: '#FFFFFF', borderRadius: 23 },
    calDayText: { color: '#FFFFFF', fontSize: 17 },
    calDayTextSelected: { color: '#000000', fontWeight: 'bold' },
});
// hi.