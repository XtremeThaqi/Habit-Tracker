<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompleteHabitRequest;
use App\Http\Resources\AchievementResource;
use App\Http\Resources\HabitCompletionResource;
use App\Models\Habit;
use App\Services\AchievementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HabitCompletionController extends Controller
{
    public function store(CompleteHabitRequest $request, Habit $habit, AchievementService $achievementService): JsonResponse
    {
        $habit = $request->user()->habits()->findOrFail($habit->id);
        $values = $request->validated();
        $completion = $habit->completions()->updateOrCreate(
            ['date' => $values['date'] ?? now()->toDateString()],
            ['completed' => $values['completed'] ?? true],
        );

        $unlocked = $completion->completed
            ? $achievementService->unlockFor($request->user())
            : collect();

        return response()->json([
            'completion' => new HabitCompletionResource($completion),
            'unlocked_achievements' => AchievementResource::collection($unlocked),
        ]);
    }

    public function index(Request $request, Habit $habit)
    {
        $habit = $request->user()->habits()->findOrFail($habit->id);

        return HabitCompletionResource::collection($habit->completions()->latest('date')->get());
    }
}
