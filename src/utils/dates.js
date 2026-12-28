import { withComma } from "./numbers";

export const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
];

export const milestones = [10, 20, 30, 45, 60, 90, 120, 180, 365];

export const weekLetters = ["M", "T", "W", "T", "F", "S", "S"];
export const everyDay = [1, 2, 3, 4, 5, 6, 7];
const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function today() {
    return formatDate(new Date());
}

export function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// what was done on a day, or only started. Undefined when there is nothing
export function getCompletion(habit, date) {
    return habit.completions?.find((completion) => completion.date.startsWith(date));
}

export function isCompletedOnDate(habit, date) {
    return !!getCompletion(habit, date)?.completed;
}

// 1 = Monday, 7 = Sunday
function getWeekday(date) {
    return new Date(`${date}T12:00`).getDay() || 7;
}

// the days a habit is for: the last entry that already counts on this date
export function getDays(habit, date = today()) {
    const entry = (habit.schedule || []).filter(({ from }) => from <= date).pop();
    return entry ? entry.days : everyDay;
}

export function isPlanned(habit, date = today()) {
    return getDays(habit, date).includes(getWeekday(date));
}

// "Tomorrow" or "Monday", for a habit that isn't planned today
export function getNextDay(habit) {
    for (let i = 1; i <= 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        if (isPlanned(habit, formatDate(date))) return i === 1 ? "Tomorrow" : dayNames[date.getDay()];
    }
}

// "Every day", "Monday to Friday", "Weekend" or "Mon, Wed, Fri"
export function getDaysText(days, long) {
    const text = days.join("");
    if (text === "1234567") return "Every day";
    if (text === "12345") return "Monday to Friday";
    if (text === "67") return "Weekend";
    const names = days.map((day) => dayNames[day % 7]);
    return names.map((name) => (long ? name : name.slice(0, 3))).join(", ");
}

// the dates of all check-offs, like "2026-12-27"
export function getDoneDays(habit) {
    return new Set(
        (habit.completions || []).filter((c) => c.completed).map((c) => c.date.slice(0, 10))
    );
}

// when the user checked something for the last time, or null
export function getLastCheckOff(habits) {
    const times = habits.flatMap((habit) => (habit.completions || []).filter((c) => c.completed).map((c) => new Date(c.created_at)));
    return times.length ? times.reduce((last, time) => (time > last ? time : last)) : null;
}

// "Sunday, 27 December"
export function getTodayLabel() {
    const now = new Date();
    return `${dayNames[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]}`;
}

// planned on this day, and the habit was already there
export function wasPlanned(habit, date) {
    return formatDate(habit.created_at) <= date && isPlanned(habit, date);
}

// total = habits that were planned that day, done = how many of them were done. Both are 0 for future days
export function getWeek(habits, dates) {
    return dates.map((date, i) => {
        const planned = date > today() ? [] : habits.filter((habit) => wasPlanned(habit, date));
        return {
            label: weekLetters[i],
            date,
            total: planned.length,
            done: planned.filter((habit) => isCompletedOnDate(habit, date)).length,
        };
    });
}

export function getCurrentWeek(habits) {
    return getWeek(habits, getLastWeeks(1)[0]);
}

// all days of a week together
export function countWeek(week) {
    return {
        done: week.reduce((sum, day) => sum + day.done, 0),
        total: week.reduce((sum, day) => sum + day.total, 0),
    };
}

// today is the last one
export function getLastDays(count) {
    const days = [];
    for (let i = count - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(formatDate(date));
    }
    return days;
}

// "1 day" or "4 days"
export function inDays(count) {
    return `${withComma(count)} ${count === 1 ? "day" : "days"}`;
}

// "27 Dec"
export function getShortDate(date) {
    const d = new Date(date);
    return `${d.getDate()} ${months[d.getMonth()].slice(0, 3)}`;
}

// "21 to 27 December" or "28 December to 3 January"
export function getDateRange(first, last) {
    const [from, to] = [first, last].map((date) => new Date(`${date}T12:00`));
    const month = from.getMonth() === to.getMonth() ? "" : ` ${months[from.getMonth()]}`;
    return `${from.getDate()}${month} to ${to.getDate()} ${months[to.getMonth()]}`;
}

// "Sun 27 Dec"
export function getShortDay(date) {
    return `${dayNames[new Date(date).getDay()].slice(0, 3)} ${getShortDate(date)}`;
}

// "Sun 27 Dec 2026"
export function getShortToday() {
    const now = new Date();
    return `${getShortDay(now)} ${now.getFullYear()}`;
}

// "21:34" in the time of the phone
export function getTime(date) {
    const d = new Date(date);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// each week is Monday to Sunday, and this week is the last one
export function getLastWeeks(count) {
    const now = new Date();
    const mondayOffset = (now.getDay() + 6) % 7;
    return Array.from({ length: count }, (_, week) =>
        weekLetters.map((letter, day) => formatDate(new Date(
            now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset - (count - 1 - week) * 7 + day
        )))
    );
}

// the streak after each day, from the first check-off to the end.
// A day off changes nothing, and today breaks nothing while it is open
export function getStreaks(habit, end = today()) {
    const doneDays = getDoneDays(habit);
    const [first] = [...doneDays].sort();
    const streaks = [];
    if (!first) return streaks;

    let streak = 0;
    const date = new Date(`${first}T12:00`);
    while (formatDate(date) <= end) {
        const day = formatDate(date);
        if (isPlanned(habit, day)) {
            if (doneDays.has(day)) streak++;
            else if (day !== today()) streak = 0;
        }
        streaks.push(streak);
        date.setDate(date.getDate() + 1);
    }
    return streaks;
}

export function getCurrentStreak(habit) {
    return getStreaks(habit).pop() || 0;
}

export function getBestStreak(habit) {
    return Math.max(0, ...getStreaks(habit));
}

// the streak on each of the last days
export function getDailyStreaks(habit, count) {
    return [...Array(count).fill(0), ...getStreaks(habit)].slice(-count);
}
