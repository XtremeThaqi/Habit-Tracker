<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HabitResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [

            "id" =>
            $this->id,


            "name" =>
            $this->name,


            "emoji" =>
            $this->emoji,


            "start_time" =>
            $this->start_time,


            "end_time" =>
            $this->end_time,


            "reminder_time" =>
            $this->reminder_time,


            "created_at" =>
            $this->created_at?->toISOString(),



            "last_completed_at" =>
            $this->last_completed_at
                ?->toISOString(),



            "type" => $this->type,

            "target" => $this->target,

            "unit" => $this->unit,

            "completions" =>
            $this->whenLoaded(
                "completions",
                function () {

                    return $this->completions
                        ->map(
                            function ($completion) {

                                return [

                                    "id" =>
                                    $completion->id,


                                    "date" =>
                                    $completion->date
                                        ->format("Y-m-d"),


                                    "completed" =>
                                    (bool)
                                    $completion->completed,

                                    "progress" =>
                                    $completion->progress ?? null,

                                    "elapsed_seconds" =>
                                    $completion->elapsed_seconds ?? null,

                                    "created_at" =>
                                    $completion->created_at?->toISOString(),

                                ];
                            }
                        );
                },
                []
            ),

            // current stats
            "total" =>
            (int)
            (
                $this->total_completions
                ??
                $this->whenLoaded(
                    "completions",
                    fn() =>
                    $this->completions
                        ->where(
                            "completed",
                            true
                        )
                        ->count(),
                    0
                )
            ),

            "streak" =>
            (int)
            (
                $this->current_streak
                ?? 0
            ),

            "longest_streak" =>
            (int)
            (
                $this->longest_streak
                ?? 0
            ),

            "longest" =>
            (int)
            (
                $this->longest_streak
                ?? 0
            ),

            "completion_percentage" =>
            (int)
            (
                $this->completion_percentage
                ?? 0
            ),

            // current progress & remaining amount
            "current_progress" => $this->whenLoaded('completions', function () {
                $today = now()->toDateString();
                $todayCompletion = $this->completions->firstWhere('date', $today);

                if (! $todayCompletion) {
                    return $this->type === 'check' ? 0 : 0;
                }

                if ($this->type === 'metric') {
                    return $todayCompletion->progress ?? 0;
                }

                if ($this->type === 'timer') {
                    // return elapsed minutes to be consistent with target unit
                    return round((($todayCompletion->elapsed_seconds ?? 0) / 60), 2);
                }

                // check
                return $todayCompletion->completed ? 1 : 0;
            }, null),

            "remaining_amount" => $this->whenLoaded('completions', function () {
                if (! $this->target) {
                    return null;
                }

                $today = now()->toDateString();
                $todayCompletion = $this->completions->firstWhere('date', $today);

                $current = 0;

                if ($todayCompletion) {
                    if ($this->type === 'metric') {
                        $current = $todayCompletion->progress ?? 0;
                        return max(0, $this->target - $current);
                    }

                    if ($this->type === 'timer') {
                        $currentSeconds = $todayCompletion->elapsed_seconds ?? 0;
                        $targetSeconds = ($this->target ?? 0) * 60;
                        return round(max(0, ($targetSeconds - $currentSeconds) / 60), 2);
                    }

                    if ($this->type === 'check') {
                        return $todayCompletion->completed ? 0 : 1;
                    }
                }

                // no completion today
                if ($this->type === 'metric') {
                    return $this->target;
                }

                if ($this->type === 'timer') {
                    return $this->target * 60;
                }

                return 1;
            }, null),

        ];
    }
}
