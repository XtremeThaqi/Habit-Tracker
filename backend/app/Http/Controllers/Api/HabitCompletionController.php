<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompleteHabitRequest;
use App\Http\Resources\HabitCompletionResource;
use App\Models\Habit;
use App\Services\AchievementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class HabitCompletionController extends Controller
{
    public function store(
        CompleteHabitRequest $request,
        Habit $habit,
        AchievementService $achievementService
    ): JsonResponse {

        $habit = $request->user()
            ->habits()
            ->findOrFail(
                $habit->id
            );

        $validated = $request->validated();

        $date = $validated["date"] ?? now(AchievementService::TIMEZONE)->toDateString();

        // Toggle completion as a simple check habit regardless of stored habit type.
        // This keeps compatibility with legacy accounts that may have 'metric' or 'timer' types.
        $completion = DB::transaction(function () use ($habit, $date) {
            $existing = $habit->completions()->whereDate('date', $date)->first();

            if ($existing) {
                // delete existing completion (toggle off)
                $existing->delete();
                $habit->recalculateStats();
                return null;
            }

            // otherwise create a simple completed record
            $created = $habit->completions()->create([
                'date' => $date,
                'completed' => true,
            ]);

            $habit->recalculateStats();

            return $created;
        });

        // Unlock achievements after change
        $unlocked = $achievementService->unlockFor($request->user());

        return response()->json([
            'completion' => $completion ? new HabitCompletionResource($completion) : null,
            'unlocked_achievements' => $unlocked,
        ]);
    }



    public function index(
        Request $request,
        Habit $habit
    ) {

        $habit =
            $request->user()
            ->habits()
            ->findOrFail(
                $habit->id
            );


        return HabitCompletionResource::collection(

            $habit->completions()
                ->latest("date")
                ->get()

        );
    }
}
