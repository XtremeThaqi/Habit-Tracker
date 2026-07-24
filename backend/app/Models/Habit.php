<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;
use App\Models\HabitCompletion;

class Habit extends Model
{
    protected $fillable = [
        'name',
        'emoji',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function completions()
    {
        return $this->hasMany(
            HabitCompletion::class
        );
    }
}
