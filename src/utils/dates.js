export const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export const milestones = [10, 20, 30, 45, 60, 90, 120, 180, 365];

const weekLetters = ["M", "T", "W", "T", "F", "S", "S"];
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

export function isCompletedOnDate(habit, date) {
  return habit.completions?.some(
    (completion) => completion.completed && formatDate(completion.date) === date
  ) || false;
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

// Monday to Sunday of this week.
// total = habits that existed that day, done = how many of them were done. Both are 0 for future days
export function getCurrentWeek(habits) {
  const now = new Date();
  const mondayOffset = (now.getDay() + 6) % 7;
  return weekLetters.map((label, i) => {
    const date = formatDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset + i));
    const existing = date > today() ? [] : habits.filter((habit) => formatDate(habit.created_at) <= date);
    return {
      label,
      date,
      total: existing.length,
      done: existing.filter((habit) => isCompletedOnDate(habit, date)).length,
    };
  });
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
  return `${count} ${count === 1 ? "day" : "days"}`;
}

// "27 Dec"
export function getShortDate(date) {
  const d = new Date(date);
  return `${d.getDate()} ${months[d.getMonth()].slice(0, 3)}`;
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

// the days in a row that end on this date
function countBack(doneDays, date) {
  let streak = 0;
  while (doneDays.has(formatDate(date))) {
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export function getCurrentStreak(habit) {
  const doneDays = getDoneDays(habit);
  const date = new Date();
  if (!doneDays.has(formatDate(date))) date.setDate(date.getDate() - 1);
  return countBack(doneDays, date);
}

// the streak on each of the last days. Today still has the streak of yesterday until it is done
export function getDailyStreaks(habit, count) {
  const doneDays = getDoneDays(habit);
  const before = new Date();
  before.setDate(before.getDate() - count);
  let streak = countBack(doneDays, before);
  return getLastDays(count).map((day) => {
    if (doneDays.has(day)) streak++;
    else if (day !== today()) streak = 0;
    return streak;
  });
}

export function getBestStreak(habit) {
  const dates = [...getDoneDays(habit)].sort();
  if (!dates.length) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i++) {
    const previous = new Date(dates[i - 1]);
    const currentDate = new Date(dates[i]);
    const diff = (currentDate - previous) / (1000 * 60 * 60 * 24);
    if (diff === 1) {
      current++;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
}
