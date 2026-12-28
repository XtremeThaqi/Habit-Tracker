<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HabitCompletion extends Model
{
    protected $fillable = [
        "habit_id",
        "date",
        "completed",
        // for metric habits
        "progress",
        // for timer habits (stored in seconds)
        "elapsed_seconds",
    ];

    protected $casts = [
        "date" =>
        "date",

        "completed" =>
        "boolean",

        "progress" => "integer",

        "elapsed_seconds" => "integer",
    ];

    public function habit(): BelongsTo
    {
        return $this->belongsTo(
            Habit::class
        );
    }

    // created_at is the time of the check-off, so it is set again when the habit is done and not only started
    public function setCompleted(bool $completed, ?Carbon $time = null): void
    {
        if ($completed && ! $this->completed) {
            $this->created_at = $time ?? now();
        }

        $this->completed = $completed;
        $this->save();
    }
}
