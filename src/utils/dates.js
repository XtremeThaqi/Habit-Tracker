export const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export const milestones = [10, 20, 30, 45, 60, 90, 120, 180, 365];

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
  return weekdays.map((name, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset + i);
    const date = formatDate(day);
    const existing = date > today() ? [] : habits.filter((habit) => formatDate(habit.created_at) <= date);
    return {
      label: name[0],
      day: day.getDate(),
      date,
      total: existing.length,
      done: existing.filter((habit) => isCompletedOnDate(habit, date)).length,
    };
  });
}

export function getLast30Days() {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push(formatDate(date));
  }
  return days;
}

export function getCurrentStreak(habit) {
  let streak = 0;
  let date = new Date();
  if (!isCompletedOnDate(habit, formatDate(date))) {
    date.setDate(date.getDate() - 1);
  }
  while (true) {
    const dateString = formatDate(date);
    if (!isCompletedOnDate(habit, dateString)) break;
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export function getBestStreak(habit) {
  const dates = [...new Set(
    habit.completions?.filter((c) => c.completed).map((c) => formatDate(c.date)) || []
  )].sort();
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
