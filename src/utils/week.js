import { countWeek, getLastWeeks, getStreaks, getWeek, isCompletedOnDate, today, wasPlanned } from "./dates";

// the ISO number, week 1 is the one with the first Thursday of the year
function getWeekNumber(dates) {
    const thursday = new Date(`${dates[3]}T12:00`);
    const firstDay = new Date(thursday.getFullYear(), 0, 1, 12);
    return Math.floor(Math.round((thursday - firstDay) / 86400000) / 7) + 1;
}

// the highest percent of its planned days, and then the longest streak at the end of the week
function getStrongest(habits, dates) {
    const list = habits.map((habit) => {
        const planned = dates.filter((date) => wasPlanned(habit, date));
        return {
            habit,
            total: planned.length,
            done: planned.filter((date) => isCompletedOnDate(habit, date)).length,
            streak: getStreaks(habit, dates[6]).pop() || 0,
            days: dates.map((date) => {
                if (isCompletedOnDate(habit, date)) return "done";
                return planned.includes(date) ? "missed" : "off";
            }),
        };
    });
    return list
        .filter(({ total }) => total > 0)
        .sort((a, b) => b.done / b.total - a.done / a.total || b.streak - a.streak)[0];
}

// what Your week shows: on Sunday this week, on all other days the last finished one.
// null when nothing was planned in it
export function getYourWeek(habits) {
    const weeks = getLastWeeks(3);
    const isSunday = weeks[2][6] === today();
    if (!isSunday) weeks.pop();
    const [datesBefore, dates] = weeks.slice(-2);

    const days = getWeek(habits, dates);
    const { done, total } = countWeek(days);
    if (total === 0) return null;

    const before = countWeek(getWeek(habits, datesBefore));
    const parts = days.map((day) => (day.total ? day.done / day.total : 0));

    return {
        title: isSunday ? "Your week" : "Last week",
        number: getWeekNumber(dates),
        days,
        done,
        total,
        more: before.total > 0 ? done - before.done : null, // than in the week before
        bestDay: done > 0 ? parts.indexOf(Math.max(...parts)) : -1,
        strongest: getStrongest(habits, dates),
        longestStreak: Math.max(0, ...habits.flatMap((habit) => getStreaks(habit, dates[6]))),
    };
}
