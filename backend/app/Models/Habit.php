<?php

namespace App\Models;

use App\Services\AchievementService;
use Carbon\Carbon;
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
        "reminder_time",
        "type",
        "target",
        "unit",
    ];

    protected $casts = [
        "start_time" => "string",
        "end_time" => "string",
        "schedule" => "array",
        "target" => "integer",
        "type" => "string",
        "unit" => "string",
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

    // check, metric (a count) or timer. Without a goal it is always a check
    public function kind(): string
    {
        return $this->target ? $this->type : 'check';
    }

    public function isPlannedOn(string $date): bool
    {
        return in_array(Carbon::parse($date)->dayOfWeekIso, $this->daysOn($date));
    }

    // the new days count from today, the days before today keep the old ones
    public function changeDays(array $days): void
    {
        $today = now(AchievementService::TIMEZONE)->toDateString();
        $days = collect($days)->map(fn ($day) => (int) $day)->sort()->values()->all();
        if ($days === $this->daysOn($today)) {
            return;
        }

        $this->schedule = collect($this->schedule)
            ->where('from', '!=', $today)
            ->push(['from' => $today, 'days' => $days])
            ->values()
            ->all();
    }

    // the last entry that already counts on this date. 1 = Monday, 7 = Sunday
    private function daysOn(string $date): array
    {
        $entry = collect($this->schedule)->where('from', '<=', $date)->last();

        return $entry['days'] ?? range(1, 7);
    }
}
