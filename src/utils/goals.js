import { getCompletion, getDays, getDaysText, today } from "./dates";
import { withComma } from "./numbers";

export const units = ["times", "glasses", "pages", "km"];
const one = { times: "time", glasses: "glass", pages: "page" };

// "check", "metric" (a count) or "timer". Without a goal it is always a check
export function getType(habit) {
    return habit.target ? habit.type : "check";
}

// how much of a count is done
export function getProgress(habit, date = today()) {
    const completion = getCompletion(habit, date);
    // the goal can be another one now, but what was done stays done
    return completion?.completed ? habit.target : completion?.progress || 0;
}

// a goal over 20 is too much for single taps, so the circle opens the sheet where the user types the number
export function isTyped(habit) {
    return getType(habit) === "metric" && habit.target > 20;
}

// from 1,000 on there is no space for the unit, and the circle shows "62%"
export function isBig(habit) {
    return getType(habit) === "metric" && habit.target >= 1000;
}

// rounded down, so it is never 100% before the goal
export function getPercent(habit) {
    return `${Math.floor((getProgress(habit) * 100) / habit.target)}%`;
}

// "8 glasses", "1 glass"
function getUnit({ target, unit }) {
    return target === 1 ? one[unit] || unit : unit;
}

// "of 8 glasses"
export function getOfGoal(habit) {
    return `of ${withComma(habit.target)} ${getUnit(habit)}`;
}

// "6 of 8 glasses"
export function getCountText(habit) {
    return `${withComma(getProgress(habit))} ${getOfGoal(habit)}`;
}

export function inMinutes(count) {
    return `${count} ${count === 1 ? "minute" : "minutes"}`;
}

// "8 glasses", "25 minutes" or null for a check
export function getGoal(habit) {
    const type = getType(habit);
    if (type === "metric") return `${withComma(habit.target)} ${getUnit(habit)}`;
    if (type === "timer") return inMinutes(habit.target);
    return null;
}

// next to the name in Habits: "6 of 8 glasses", "6,200 of 10,000", "25 minutes", "12 minutes left" or null for a check
export function getRowText(habit, minutesLeft) {
    if (minutesLeft) return `${inMinutes(minutesLeft)} left`;
    if (isBig(habit)) return `${withComma(getProgress(habit))} of ${withComma(habit.target)}`;
    return getType(habit) === "metric" ? getCountText(habit) : getGoal(habit);
}

// how much was done on these days: { count: 232, unit: "glasses" }, 45 "minutes" or 6 "hours".
// Null for a check and when it is nothing
export function getDone(habit, days) {
    const type = getType(habit);
    const done = (habit.completions || []).filter((completion) => days.includes(completion.date.slice(0, 10)));

    if (type === "metric") {
        // not getProgress, an old day can have had another goal
        const count = done.reduce((sum, { progress }) => sum + (progress || 0), 0);
        return count ? { count, unit: getUnit({ target: count, unit: habit.unit }) } : null;
    }
    if (type === "timer") {
        const seconds = done.reduce((sum, { elapsed_seconds }) => sum + (elapsed_seconds || 0), 0);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        if (hours) return { count: hours, unit: hours === 1 ? "hour" : "hours" };
        return minutes ? { count: minutes, unit: minutes === 1 ? "minute" : "minutes" } : null;
    }
    return null;
}

// what a tap on the check does, for VoiceOver
export function getCheckLabel(habit, done) {
    if (isTyped(habit)) return `Type how much for ${habit.name}`;
    if (done) return `Undo ${habit.name}`;
    return `${{ check: "Complete", metric: "Add one to", timer: "Start" }[getType(habit)]} ${habit.name}`;
}

// under the name in Details: "8 glasses, every day" or "Monday, Wednesday, Friday". Null for a check of every day
export function getPlanText(habit) {
    const goal = getGoal(habit);
    const days = getDaysText(getDays(habit), true);
    if (!goal) return days === "Every day" ? null : days;
    return `${goal}, ${/^(Every|Weekend)/.test(days) ? days.toLowerCase() : days}`;
}
