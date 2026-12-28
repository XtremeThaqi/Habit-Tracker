<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HabitCompletionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "habit_id" => $this->habit_id,
            "date" => $this->date?->toDateString(),
            "completed" => (bool) $this->completed,
            "progress" => $this->progress ?? null,
            "elapsed_seconds" => $this->elapsed_seconds ?? null,
            "created_at" => $this->created_at?->toISOString(),
        ];
    }
}
