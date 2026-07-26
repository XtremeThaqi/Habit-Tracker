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

        "last_completed_at" => "date",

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
        $possible =
            30;


        if ($possible === 0) {
            return 0;
        }


        return min(
            100,
            round(
                ($this->total_completions / $possible) * 100
            )
        );
    }



    public function markCompleted(
        string $date
    ): void {

        $this->increment(
            "total_completions"
        );


        $this->update([

            "last_completed_at" =>
            $date,

            "current_streak" =>
            $this->calculateCurrentStreak(
                $date
            ),

        ]);



        if (
            $this->current_streak >
            $this->longest_streak
        ) {

            $this->update([

                "longest_streak" =>
                $this->current_streak,

            ]);
        }
    }



    public function removeCompletion(): void
    {

        $this->decrement(
            "total_completions"
        );


        $this->update([

            "current_streak" =>
            0,

        ]);
    }



    private function calculateCurrentStreak(
        string $date
    ): int {

        if (!$this->last_completed_at) {

            return 1;
        }


        $difference =
            now()
            ->parse($this->last_completed_at)
            ->diffInDays(
                $date
            );


        if ($difference === 1) {

            return $this->current_streak + 1;
        }


        return 1;
    }
}
