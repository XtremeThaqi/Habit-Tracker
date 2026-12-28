<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class AchievementService
{
    // days are counted in Kosovo time
    public const TIMEZONE = 'Europe/Belgrade';

    public const DEFINITIONS = [
        ['id' => 'first', 'title' => 'First Step', 'type' => 'total', 'goal' => 1],
        ['id' => 'streak15', 'title' => 'Consistency Master', 'type' => 'streak', 'goal' => 15],
        ['id' => 'streak30', 'title' => 'Habit Champion', 'type' => 'streak', 'goal' => 30],
        ['id' => 'hundred', 'title' => 'Unstoppable', 'type' => 'total', 'goal' => 100],
        ['id' => 'perfectWeek', 'title' => 'Perfect Week', 'type' => 'perfect', 'goal' => 7],
        ['id' => 'perfectMonth', 'title' => 'Perfect Month', 'type' => 'perfect', 'goal' => 30],
    ];

    // all awards with the user's progress. Unlocks the ones that were already reached
    public function listFor(User $user): Collection
    {
        [$best, $current] = $this->countFor($user);
        $this->unlock($user, $best);
        $unlocked = $user->achievements()->pluck('unlocked_at', 'achievement_id');

        return collect(self::DEFINITIONS)->map(fn (array $award) => [
            ...$award,
            'progress' => $unlocked->has($award['id']) ? $award['goal'] : $current[$award['type']],
            'unlocked_at' => $unlocked->get($award['id'])?->toISOString(),
        ]);
    }

    // returns only the awards that are new
    public function unlockFor(User $user): Collection
    {
        [$best] = $this->countFor($user);

        return $this->unlock($user, $best);
    }

    // an award is never taken away, so this only adds
    private function unlock(User $user, array $best): Collection
    {
        $earned = $user->achievements()->pluck('achievement_id');

        return collect(self::DEFINITIONS)
            ->filter(fn (array $award) => ! $earned->contains($award['id']) && $best[$award['type']] >= $award['goal'])
            ->map(function (array $award) use ($user) {
                $achievement = $user->achievements()->firstOrCreate(
                    ['achievement_id' => $award['id']],
                    ['unlocked_at' => now()]
                );

                return [...$award, 'unlocked_at' => $achievement->unlocked_at->toISOString()];
            })
            ->values();
    }

    // the best and the current number for each type of award
    private function countFor(User $user): array
    {
        $habits = $user->habits()->with('completions')->get();
        $done = $habits->mapWithKeys(fn (Habit $habit) => [$habit->id => $this->doneDays($habit)]);
        $created = $habits->mapWithKeys(fn (Habit $habit) => [
            $habit->id => $habit->created_at->timezone(self::TIMEZONE)->toDateString(),
        ]);

        $streaks = $habits->map(fn (Habit $habit) => $this->countRuns(
            $done[$habit->id],
            fn (string $day) => $habit->isPlannedOn($day) ? $done[$habit->id]->has($day) : null
        ));

        // a perfect day is one when every habit that already existed and is planned was done
        $perfect = $this->countRuns(
            $done->collapse(),
            function (string $day) use ($habits, $created, $done) {
                $planned = $habits->filter(fn (Habit $habit) => $created[$habit->id] <= $day && $habit->isPlannedOn($day));

                return $planned->isEmpty() ? null : $planned->every(fn (Habit $habit) => $done[$habit->id]->has($day));
            }
        );

        $total = $done->sum(fn (Collection $days) => $days->count());

        return [
            ['total' => $total, 'streak' => $streaks->max('best') ?? 0, 'perfect' => $perfect['best']],
            ['total' => $total, 'streak' => $streaks->max('current') ?? 0, 'perfect' => $perfect['current']],
        ];
    }

    // the days are the keys: '2026-12-28' => ...
    private function doneDays(Habit $habit): Collection
    {
        return $habit->completions->where('completed', true)
            ->mapWithKeys(fn ($completion) => [$completion->date->toDateString() => true]);
    }

    // goes from the first check-off to today. $isDone says true, false, or null for a day off.
    // A day off is skipped, and today breaks nothing while it is open
    private function countRuns(Collection $doneDays, callable $isDone): array
    {
        $best = 0;
        $run = 0;
        $today = now(self::TIMEZONE)->toDateString();
        $first = $doneDays->keys()->min() ?? $today;

        for ($date = Carbon::parse($first); $date->toDateString() <= $today; $date->addDay()) {
            $day = $date->toDateString();
            $done = $isDone($day);

            if ($done) {
                $run++;
            } elseif ($done === false && $day !== $today) {
                $run = 0;
            }
            $best = max($best, $run);
        }

        return ['best' => $best, 'current' => $run];
    }
}
