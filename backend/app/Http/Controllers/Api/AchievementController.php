<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AchievementResource;
use App\Services\AchievementService;
use Illuminate\Http\Request;

class AchievementController extends Controller
{
    public function index(Request $request, AchievementService $achievementService)
    {
        return AchievementResource::collection($achievementService->listFor($request->user()));
    }
}
