export function today() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatDate(date) {
  const d = new Date(date);

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function isCompletedOnDate(habit, date) {
  return (
    habit.completions?.some(
      (c) => c.completed && formatDate(c.date) === date,
    ) || false
  );
}

export function getLast7Days() {
  const days = [];

  const labels = ["M", "T", "W", "T", "F", "S", "S"];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();

    date.setDate(date.getDate() - i);

    days.push({
      label: labels[6 - i],

      date: formatDate(date),
    });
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
  return (
    habit.completions?.filter(
      (c) => c.completed && formatDate(c.date) >= startDate,
    ).length || 0
  );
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

  while (true) {
    const completed = isCompletedOnDate(habit, formatDate(date));

    if (!completed) break;

    streak++;

    date.setDate(date.getDate() - 1);
  }

  return streak;
}

export function getBestStreak(habit) {
  const dates = [
    ...new Set(
      habit.completions
        ?.filter((c) => c.completed)
        .map((c) => formatDate(c.date)) || [],
    ),
  ].sort();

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

  const days = new Date(year, month + 1, 0).getDate();

  const result = [];

  for (let i = 1; i <= days; i++) {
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
