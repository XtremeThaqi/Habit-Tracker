<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

// makes a user that everybody can try for one day, with habits that look used
class DemoService
{
    private const DAYS = 60;

    // the newest is on top in the app. "today" is how much is done today, "missed" says how many days ago it was
    // not done, and "hour" is when it is usually checked off
    private const HABITS = [
        ['name' => 'Drink water', 'emoji' => 'water-outline', 'type' => 'metric', 'target' => 8, 'unit' => 'glasses',
            'today' => 6, 'missed' => [12, 20, 27, 33, 41, 52], 'hour' => 20],
        ['name' => 'Read', 'emoji' => 'book-open-page-variant-outline', 'type' => 'metric', 'target' => 10, 'unit' => 'pages',
            'today' => 10, 'missed' => [9, 15, 24, 25, 38, 47, 55], 'hour' => 21],
        ['name' => 'Walk', 'emoji' => 'walk', 'type' => 'metric', 'target' => 10000, 'unit' => 'steps',
            'today' => 6200, 'missed' => [6, 11, 18, 19, 26, 34, 40, 48, 56], 'hour' => 18],
        ['name' => 'Study C++', 'emoji' => 'school', 'type' => 'timer', 'target' => 25,
            'today' => 0, 'missed' => [22, 31, 44, 45, 53], 'hour' => 17],
        ['name' => 'No phone in bed', 'emoji' => 'cellphone-off', 'type' => 'check',
            'today' => 1, 'missed' => [2, 7, 10, 17, 23, 29, 36, 43, 51, 58], 'hour' => 7],
        ['name' => 'Gym', 'emoji' => 'dumbbell', 'type' => 'check', 'days' => [1, 3, 5],
            'today' => 0, 'missed' => [9, 10, 11, 26, 27, 28, 44, 45], 'hour' => 19],
    ];

    public function __construct(private AchievementService $achievementService) {}

    public function create(): User
    {
        return DB::transaction(function () {
            $user = new User([
                'name' => 'Demo',
                'email' => Str::lower(Str::random(12)).'@demo.invalid', // .invalid never exists
                'password' => Str::random(40),
            ]);
            $user->demo_until = now()->addDay();
            $user->save();

            $this->addHabits($user);
            $this->achievementService->unlockFor($user); // now, so no message comes with the first tap

            return $user;
        });
    }

    // returns how many were deleted. A normal user has no demo_until, so it is never one of them
    public function deleteOld(): int
    {
        $ids = User::query()->where('demo_until', '<=', now())->pluck('id');
        if ($ids->isEmpty()) {
            return 0;
        }

        PersonalAccessToken::query()->whereMorphedTo('tokenable', User::class)->whereIn('tokenable_id', $ids)->delete();

        return User::query()->whereNotNull('demo_until')->whereIn('id', $ids)->delete();
    }

    // one insert for all habits and one for all days, because the database is far away
    private function addHabits(User $user): void
    {
        $start = now(AchievementService::TIMEZONE)->startOfDay()->subDays(self::DAYS);

        Habit::query()->insert(array_map(fn (array $habit, int $i) => [
            'user_id' => $user->id,
            'name' => $habit['name'],
            'emoji' => $habit['emoji'],
            'type' => $habit['type'],
            'target' => $habit['target'] ?? null,
            'unit' => $habit['unit'] ?? null,
            'schedule' => isset($habit['days'])
                ? json_encode([['from' => $start->toDateString(), 'days' => $habit['days']]])
                : null,
            'created_at' => $start->copy()->addHours(6)->subMinutes($i)->utc(),
            'updated_at' => now(),
        ], self::HABITS, array_keys(self::HABITS)));

        $ids = $user->habits()->pluck('id', 'name');
        HabitCompletion::query()->insert(array_merge(
            ...array_map(fn (array $habit) => $this->makeDays($ids[$habit['name']], $habit), self::HABITS)
        ));
    }

    private function makeDays(int $habitId, array $habit): array
    {
        $days = [];
        foreach (range(self::DAYS, 0) as $daysAgo) {
            $date = now(AchievementService::TIMEZONE)->startOfDay()->subDays($daysAgo);
            if (! in_array($date->dayOfWeekIso, $habit['days'] ?? range(1, 7))) {
                continue;
            }

            $goal = $habit['target'] ?? 1;
            $done = in_array($daysAgo, $habit['missed']) ? 0 : $goal;
            if ($daysAgo === 0) {
                $done = $habit['today'];
            } elseif ($done === 0 && $habit['type'] === 'metric' && $daysAgo % 2 === 0) {
                $done = intdiv($goal, 2); // started, but not finished
            }
            if ($done === 0) {
                continue;
            }

            $time = $date->copy()->setTime($habit['hour'], $daysAgo * 17 % 60)->utc()->min(now());
            $days[] = [
                'habit_id' => $habitId,
                'date' => $date->toDateString(),
                'completed' => $done === $goal,
                'progress' => $habit['type'] === 'metric' ? $done : null,
                'elapsed_seconds' => $habit['type'] === 'timer' ? $goal * 60 : null,
                'created_at' => $time,
                'updated_at' => $time,
            ];
        }

        return $days;
    }
}
