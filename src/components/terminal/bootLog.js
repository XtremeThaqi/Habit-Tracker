import { Platform } from "react-native";
import { toCommand } from "./Prompt";
import { formatDate, getDoneDays, getLastDays, getShortDate, isPlanned, months } from "../../utils/dates";
import { getGoal, getType } from "../../utils/goals";
import { withComma } from "../../utils/numbers";

const MAX_HISTORY = 150;
const phone = Platform.OS === "ios" ? "iphone" : Platform.OS;

// these don't need the habits, so they show while the app still loads
export function getFirstLines(name, reminder) {
    return [
        { text: `habit 1.0 booting on ${name ? `${name}-` : ""}${phone}` },
        { text: `command line: look=terminal reminders=${reminder.on ? "on" : "off"}` },
        { text: "cpu0: you, 1 core, ready" },
        { text: `clock: ${Intl.DateTimeFormat().resolvedOptions().timeZone}, 24 hours` },
    ];
}

// "calendar: 5 months mapped, Aug to Dec"
function getCalendar(habits) {
    const now = new Date();
    const first = new Date(Math.min(...habits.map((habit) => new Date(habit.created_at))));
    const count = (now.getFullYear() - first.getFullYear()) * 12 + now.getMonth() - first.getMonth() + 1;
    const name = (date) => months[date.getMonth()].slice(0, 3);
    return count === 1 ? `1 month mapped, ${name(now)}` : `${count} months mapped, ${name(first)} to ${name(now)}`;
}

// every habit on its days in the last 27 days, "streak: 03 Dec study-c++    missed"
function getHistory(habits, nameLength) {
    const list = habits.map((habit) => ({
        habit,
        name: toCommand(habit.name).slice(0, nameLength).padEnd(nameLength),
        created: formatDate(habit.created_at),
        done: getDoneDays(habit),
    }));

    return getLastDays(28).slice(0, 27).flatMap((day) =>
        list.filter(({ habit, created }) => created <= day && isPlanned(habit, day)).map(({ name, done }) => {
            const ok = done.has(day);
            return { text: `streak: ${getShortDate(`${day}T12:00`).padStart(6, "0")} ${name} ${ok ? "ok" : "missed"}`, red: !ok };
        })
    ).slice(-MAX_HISTORY);
}

// everything that needs the habits. columns = how many letters fit in a line
export function getHabitLines(habits, columns) {
    if (!habits.length) return [{ text: "streakfs: empty, no habits yet" }];

    const checkOffs = habits.reduce((sum, habit) => sum + habit.total, 0);
    const longest = Math.max(...habits.map((habit) => toCommand(habit.name).length));
    return [
        { text: `memory: ${withComma(checkOffs)} check-offs available` },
        { text: `calendar: ${getCalendar(habits)}` },
        ...habits.map((habit, i) => ({ text: `habit${i}: ${[toCommand(habit.name), getGoal(habit)].filter(Boolean).join(", ")}` })),
        { text: "streakfs: reading history" },
        ...getHistory(habits, Math.min(longest, columns - 33)), // 33 = the time, the date and "missed"
        { text: "streakfs: clean, 0 errors" },
    ];
}

export function getServices({ user, reminder, online, habits }) {
    return [
        "Mounted /habits",
        "Mounted /streaks",
        "Started Calendar",
        "Started Streak counter",
        "Started Award keeper",
        habits.some((habit) => getType(habit) === "metric") && "Started Counter",
        habits.some((habit) => getType(habit) === "timer") && "Started Focus timer",
        reminder.on && `Started Reminders at ${reminder.time}`,
        user && `Loaded profile ${user.toLowerCase()}`,
        online && "Reached target Network",
        "Reached target Today",
        "Started Habit on tty1",
    ].filter(Boolean).map((text) => ({ text, ok: true }));
}

// "0.366365", each line comes a bit later than the one before
export function addTimes(lines) {
    let time = 0;
    return lines.map((line, i) => {
        time += ((i * 7919) % 97 + 3) / 4800;
        return { ...line, time: time.toFixed(6) };
    });
}
