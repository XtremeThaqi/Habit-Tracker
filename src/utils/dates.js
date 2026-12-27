export const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export const milestones = [10, 20, 30, 45, 60, 90, 120, 180, 365];

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function calculateCompletionRate(completed, total) {
  if (!total) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
}

export function calculateWeeklyScore(habits) {
  const days = getLast7Days();
  let completed = 0;
  const possible = habits.length * 7;
  habits.forEach((habit) => {
    days.forEach((day) => {
      if (isCompletedOnDate(habit, day.date)) completed++;
    });
  });
  return calculateCompletionRate(completed, possible);
}

export function calculateMonthlyScore(habits) {
  const days = getLast30Days();
  let completed = 0;
  const possible = habits.length * days.length;
  habits.forEach((habit) => {
    days.forEach((day) => {
      if (isCompletedOnDate(habit, day)) completed++;
    });
  });
  return calculateCompletionRate(completed, possible);
}

export function calculateTotalCompletions(habits) {
  return habits.reduce((total, habit) => total + (habit.total || 0), 0);
}

export function calculateBestStreak(habits) {
  return Math.max(0, ...habits.map((habit) => getBestStreak(habit)));
}

export function calculateActiveDays(habits) {
  const dates = new Set();
  habits.forEach((habit) => {
    habit.completions?.forEach((completion) => {
      if (completion.completed) dates.add(formatDate(completion.date));
    });
  });
  return dates.size;
}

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

// Monday to Sunday of this week
export function getCurrentWeek() {
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  const now = new Date();
  const mondayOffset = (now.getDay() + 6) % 7;
  return labels.map((label, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset + i);
    return { label, day: date.getDate(), date: formatDate(date) };
  });
}

export function getLast7Days() {
  const days = [];
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({ label: labels[6 - i], date: formatDate(date) });
  }
  return days;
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

export function getCompletedDays(habits, days) {
  return days.map((day) => ({
    date: day,
    completed: habits.some((habit) => isCompletedOnDate(habit, day)),
  }));
}

export function getHabitCompletionCount(habit, startDate) {
  return habit.completions?.filter(
    (completion) => completion.completed && formatDate(completion.date) >= startDate
  ).length || 0;
}

export function isWithinDays(date, amount) {
  const now = new Date();
  const target = new Date(date);
  const difference = Math.floor((now - target) / (1000 * 60 * 60 * 24));
  return difference >= 0 && difference <= amount;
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

export function getCurrentMonthDays() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const result = [];
  for (let i = 1; i <= totalDays; i++) {
    const date = new Date(year, month, i);
    result.push({
      day: i,
      date: formatDate(date),
      future: date > now,
      today: i === now.getDate(),
    });
  }
  return result;
}