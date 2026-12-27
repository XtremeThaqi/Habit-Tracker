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

    // the best and the current number for each type of award. Days are saved as keys: '2026-12-28' => ...
    private function countFor(User $user): array
    {
        $habits = $user->habits()->with('completions')->get()->map(fn (Habit $habit) => [
            'created' => $habit->created_at->timezone(self::TIMEZONE)->toDateString(),
            'days' => $habit->completions->where('completed', true)
                ->map(fn ($completion) => $completion->date->toDateString())
                ->sort()->flip(),
        ]);

        $total = $habits->sum(fn (array $habit) => $habit['days']->count());
        $perfectDays = $this->perfectDays($habits);

        return [
            [
                'total' => $total,
                'streak' => $habits->max(fn (array $habit) => $this->longestRun($habit['days'])) ?? 0,
                'perfect' => $this->longestRun($perfectDays),
            ],
            [
                'total' => $total,
                'streak' => $habits->max(fn (array $habit) => $this->currentRun($habit['days'])) ?? 0,
                'perfect' => $this->currentRun($perfectDays),
            ],
        ];
    }

    // days when every habit that already existed was done
    private function perfectDays(Collection $habits): Collection
    {
        return $habits->pluck('days')->collapse()->sortKeys()
            ->filter(function ($value, string $day) use ($habits) {
                $existing = $habits->filter(fn (array $habit) => $habit['created'] <= $day);

                return $existing->isNotEmpty() && $existing->every(fn (array $habit) => $habit['days']->has($day));
            });
    }

    private function longestRun(Collection $days): int
    {
        $longest = 0;
        $run = 0;
        $previous = null;

        foreach ($days->keys() as $day) {
            $isNext = $previous && Carbon::parse($previous)->addDay()->toDateString() === $day;
            $run = $isNext ? $run + 1 : 1;
            $longest = max($longest, $run);
            $previous = $day;
        }

        return $longest;
    }

    // the run until today, or until yesterday if today isn't finished
    private function currentRun(Collection $days): int
    {
        $day = Carbon::today(self::TIMEZONE);
        if (! $days->has($day->toDateString())) {
            $day->subDay();
        }

        $run = 0;
        while ($days->has($day->toDateString())) {
            $run++;
            $day->subDay();
        }

        return $run;
    }
}
