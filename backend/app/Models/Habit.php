<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Habit extends Model
{
    protected $fillable = [
        "name",
        "emoji",
        "start_time",
        "end_time",
    ];

    protected $casts = [
        "start_time" => "string",
        "end_time" => "string",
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

    public function currentStreak()
    {
        $streak = 0;

        $days = $this->completions()
            ->where("completed", true)
            ->orderByDesc("date")
            ->pluck("date")
            ->map(
                fn($date) =>
                $date->format("Y-m-d")
            );

        foreach ($days as $index => $day) {

            if (
                $day === now()
                ->subDays($index)
                ->format("Y-m-d")
            ) {
                $streak++;
            } else {
                break;
            }
        }

        return $streak;
    }
}
