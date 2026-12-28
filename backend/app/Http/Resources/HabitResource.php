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


            "schedule" =>
            $this->schedule,


            "created_at" =>
            $this->created_at?->toISOString(),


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

        ];
    }
}
