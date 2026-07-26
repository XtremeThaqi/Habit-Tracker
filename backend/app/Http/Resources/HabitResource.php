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


            "created_at" =>
            $this->created_at?->toISOString(),



            "last_completed_at" =>
            $this->last_completed_at
                ?->toISOString(),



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

                                ];
                            }
                        );
                },
                []
            ),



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



            "completion_percentage" =>
            (int)
            (
                $this->completion_percentage
                ?? 0
            ),


        ];
    }
}
