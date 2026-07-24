<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AchievementResource;
use App\Services\AchievementService;
use Illuminate\Http\Request;

class AchievementController extends Controller
{
    public function index(Request $request)
    {
        $unlocked = $request->user()->achievements()->pluck('unlocked_at', 'achievement_id');
        $achievements = collect(AchievementService::DEFINITIONS)->map(function (array $achievement) use ($unlocked): array {
            $unlockedAt = $unlocked->get($achievement['id']);

            return [...$achievement, 'unlocked_at' => $unlockedAt?->toISOString()];
        });

        return AchievementResource::collection($achievements);
    }
}
