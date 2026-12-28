<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AchievementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this['id'],
            'title' => $this['title'],
            'type' => $this['type'],
            'goal' => $this['goal'],
            'progress' => $this['progress'],
            'unlocked_at' => $this['unlocked_at'],
        ];
    }
}
