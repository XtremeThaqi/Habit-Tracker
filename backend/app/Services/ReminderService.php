<?php

namespace App\Services;

use App\Models\Habit;
use App\Models\PushSubscription;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

// finds the reminders that are due now, for the browsers
class ReminderService
{
    private const MAX_LATE = 15; // minutes, an older one is not sent anymore

    private const MAX_TEXT = 300; // a push message has only 4 KB

    public function __construct(private PushSender $sender) {}

    // returns how many were sent
    public function send(): int
    {
        [$now, $subscriptions] = $this->takeSubscriptions();
        if ($subscriptions->isEmpty()) {
            return 0;
        }

        $habits = Habit::query()
            ->whereIn('user_id', $subscriptions->pluck('user_id')->unique())
            ->with(['completions' => fn ($query) => $query
                ->where('completed', true)
                ->where('date', '>=', $now->copy()->subDays(2)->toDateString())])
            ->latest() // like in the app
            ->get()
            ->groupBy('user_id');

        $messages = $subscriptions->flatMap(
            fn (PushSubscription $subscription) => $this->getMessages($subscription, $habits->get($subscription->user_id, collect()), $now)
        );
        $results = collect($this->sender->send($messages->all()));

        // the push service doesn't know these browsers anymore
        $dead = $results->filter(fn (?int $status) => in_array($status, [404, 410]))->keys();
        if ($dead->isNotEmpty()) {
            PushSubscription::query()->whereKey($messages->only($dead)->pluck('subscription.id'))->delete();
        }

        return $results->filter(fn (?int $status) => $status >= 200 && $status < 300)->count();
    }

    // sets checked_at before anything is sent, so nothing comes twice. When two calls come at the same time,
    // the second one waits for the lock and then sees the new time
    private function takeSubscriptions(): array
    {
        return DB::transaction(function () {
            $subscriptions = PushSubscription::query()
                ->whereHas('user', fn ($query) => $query->whereNull('demo_until')->orWhere('demo_until', '>', now()))
                ->lockForUpdate()
                ->get();
            $now = now()->startOfSecond();
            PushSubscription::query()->whereKey($subscriptions->modelKeys())->update(['checked_at' => $now]);

            return [$now, $subscriptions]; // they still have the old checked_at
        });
    }

    private function getMessages(PushSubscription $subscription, Collection $habits, Carbon $now): Collection
    {
        $messages = $habits
            ->filter(function (Habit $habit) use ($subscription, $now) {
                $day = $this->getDueDay($habit->reminder_time, $subscription, $now);

                return $day && $this->isOpen($habit, $day);
            })
            ->map(fn (Habit $habit) => [
                'subscription' => $subscription,
                'title' => $habit->name,
                'body' => 'Time for your habit.',
            ]);

        $day = $this->getDueDay($subscription->daily_time, $subscription, $now);
        $open = $day ? $habits->filter(fn (Habit $habit) => $this->isOpen($habit, $day)) : collect();
        if ($open->isNotEmpty()) {
            $messages->push([
                'subscription' => $subscription,
                'title' => $open->count().' '.Str::plural('habit', $open->count()).' left today',
                'body' => Str::limit($open->implode('name', ', '), self::MAX_TEXT),
            ]);
        }

        return $messages->values();
    }

    // the date where the user is, when this time came since the last check. Otherwise null
    private function getDueDay(?string $time, PushSubscription $subscription, Carbon $now): ?string
    {
        if (! $time) {
            return null;
        }

        $due = $now->copy()->setTimezone($subscription->timezone)->setTimeFromTimeString($time);
        if ($due > $now) {
            $due->subDay(); // 23:59, when it is just after midnight
        }
        $isDue = $due > $subscription->checked_at && $due >= $now->copy()->subMinutes(self::MAX_LATE);

        return $isDue ? $due->toDateString() : null;
    }

    private function isOpen(Habit $habit, string $day): bool
    {
        return $habit->isPlannedOn($day)
            && ! $habit->completions->contains(fn ($completion) => $completion->date->toDateString() === $day);
    }
}
