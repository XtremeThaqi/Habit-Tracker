<?php

namespace App\Models;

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
}
