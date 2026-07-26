<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HabitResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [

            "id" => $this->id,

            "name" => $this->name,

            "emoji" => $this->emoji,

            "start_time" => $this->start_time,

            "end_time" => $this->end_time,

            "created_at" =>
            $this->created_at?->toISOString(),


            "completions" =>
            $this->completions->map(
                function ($completion) {

                    return [
                        "id" =>
                        $completion->id,

                        "date" =>
                        $completion->date
                            ->format("Y-m-d"),

                        "completed" =>
                        $completion->completed,
                    ];
                }
            ),


            "total" =>
            $this->completions
                ->where(
                    "completed",
                    true
                )
                ->count(),


            "streak" =>
            $this->currentStreak(),

        ];
    }
}
