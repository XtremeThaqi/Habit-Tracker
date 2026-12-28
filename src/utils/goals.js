import { getCompletion, getDays, getDaysText, today } from "./dates";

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

// "8 glasses", "1 glass"
function getUnit({ target, unit }) {
    return target === 1 ? one[unit] || unit : unit;
}

// "6 of 8 glasses"
export function getCountText(habit, progress = getProgress(habit)) {
    return `${progress} of ${habit.target} ${getUnit(habit)}`;
}

export function inMinutes(count) {
    return `${count} ${count === 1 ? "minute" : "minutes"}`;
}

// "8 glasses", "25 minutes" or null for a check
export function getGoal(habit) {
    const type = getType(habit);
    if (type === "metric") return `${habit.target} ${getUnit(habit)}`;
    if (type === "timer") return inMinutes(habit.target);
    return null;
}

// next to the name in Habits: "6 of 8 glasses", "25 minutes", "12 minutes left" or null for a check
export function getRowText(habit, minutesLeft) {
    if (minutesLeft) return `${inMinutes(minutesLeft)} left`;
    return getType(habit) === "metric" ? getCountText(habit) : getGoal(habit);
}

// what a tap on the check does, for VoiceOver
export function getCheckLabel(habit, done) {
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
