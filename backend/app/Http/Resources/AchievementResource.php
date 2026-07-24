<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AchievementResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => data_get($this->resource, 'id'),
            'emoji' => data_get($this->resource, 'emoji'),
            'title' => data_get($this->resource, 'title'),
            'subtitle' => data_get($this->resource, 'subtitle'),
            'type' => data_get($this->resource, 'type'),
            'goal' => data_get($this->resource, 'goal'),
            'unlocked_at' => data_get($this->resource, 'unlocked_at'),
        ];
    }
}
