<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

class Habit extends Model
{
    protected $fillable = [
        "name",
        "emoji",
        "start_time",
        "end_time",
        "reminder_time",
        // polymorphic habit fields
        "type",
        "target",
        "unit",
        // stats
        "total_completions",
        "current_streak",
        "longest_streak",
        "last_completed_at",
    ];

    protected $casts = [
        "start_time" => "string",
        "end_time" => "string",
        "last_completed_at" => "datetime",
        "total_completions" => "integer",
        "current_streak" => "integer",
        "longest_streak" => "integer",
        "target" => "integer",
        "type" => "string",
        "unit" => "string",
    ];

    protected $appends = [
        "completion_percentage",
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(
            User::class
        );
    }

    public function completions(): HasMany
    {
        return $this->hasMany(
            HabitCompletion::class
        );
    }

    public function getCompletionPercentageAttribute(): int
    {
        $days = 30;

        if ($days === 0) {
            return 0;
        }

        return min(
            100,
            round(
                (($this->total_completions ?? 0) / $days) * 100
            )
        );
    }

    public function recalculateStats(): void
    {
        $dates = $this->completions()
            ->where(
                "completed",
                true
            )
            ->orderBy(
                "date"
            )
            ->pluck("date")
            ->map(
                fn($date) =>
                Carbon::parse($date)
                    ->format("Y-m-d")
            )
            ->unique()
            ->values();

        $this->total_completions =
            $dates->count();

        $this->current_streak =
            $this->calculateCurrentStreak(
                $dates
            );

        $this->longest_streak =
            $this->calculateLongestStreak(
                $dates
            );

        $this->last_completed_at =
            $dates->isNotEmpty()
            ? Carbon::parse(
                $dates->last()
            )
            : null;

        $this->save();
    }

    private function calculateCurrentStreak(
        Collection $dates
    ): int {
        if ($dates->isEmpty()) {
            return 0;
        }

        $streak = 0;

        $date = Carbon::today();

        while (
            $dates->contains(
                $date->format("Y-m-d")
            )
        ) {
            $streak++;

            $date->subDay();
        }

        return $streak;
    }

    private function calculateLongestStreak(
        Collection $dates
    ): int {
        if ($dates->isEmpty()) {
            return 0;
        }

        $longest = 1;

        $current = 1;

        for (
            $i = 1;
            $i < $dates->count();
            $i++
        ) {
            $previous =
                Carbon::parse(
                    $dates[$i - 1]
                );

            $currentDate =
                Carbon::parse(
                    $dates[$i]
                );

            if (
                $previous
                ->addDay()
                ->format("Y-m-d")
                ===
                $currentDate
                ->format("Y-m-d")
            ) {
                $current++;
            } else {
                $current = 1;
            }

            $longest = max(
                $longest,
                $current
            );
        }

        return $longest;
    }
}
