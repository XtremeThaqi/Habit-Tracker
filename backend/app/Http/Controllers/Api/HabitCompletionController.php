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

        $date = $validated["date"] ?? now()->toDateString();

        // find existing completion record for date
        $completion =
            $habit->completions()
            ->whereDate(
                "date",
                $date
            )
            ->first();

        // Handle by habit type
        if ($habit->type === 'check') {
            // backward-compatible toggle behavior
            if ($completion) {
                DB::transaction(function () use ($completion, $habit) {
                    $completion->delete();
                    $habit->recalculateStats();
                });

                return response()->json([
                    "completion" => null,
                    "unlocked_achievements" => [],
                ]);
            }

            $completion = DB::transaction(function () use ($habit, $date) {
                $completion = $habit->completions()->create([
                    'date' => $date,
                    'completed' => true,
                ]);

                $habit->recalculateStats();

                return $completion;
            });
        } elseif ($habit->type === 'metric') {
            $progress = $validated['progress'] ?? null;

            if (! is_int($progress)) {
                return response()->json([
                    'message' => 'progress is required for metric habits'
                ], 422);
            }

            $completedFlag = $progress >= ($habit->target ?? PHP_INT_MAX);

            $completion = DB::transaction(function () use ($habit, $date, $progress, $completedFlag, $completion) {
                if ($completion) {
                    $completion->update([
                        'progress' => $progress,
                        'completed' => $completedFlag,
                    ]);
                } else {
                    $completion = $habit->completions()->create([
                        'date' => $date,
                        'progress' => $progress,
                        'completed' => $completedFlag,
                    ]);
                }

                $habit->recalculateStats();

                return $completion;
            });
        } elseif ($habit->type === 'timer') {
            $elapsed = $validated['elapsed_seconds'] ?? null;

            if (! is_int($elapsed)) {
                return response()->json([
                    'message' => 'elapsed_seconds is required for timer habits'
                ], 422);
            }

            $targetSeconds = ($habit->target ?? 0) * 60;
            $completedFlag = $elapsed >= $targetSeconds;

            $completion = DB::transaction(function () use ($habit, $date, $elapsed, $completedFlag, $completion) {
                if ($completion) {
                    $completion->update([
                        'elapsed_seconds' => $elapsed,
                        'completed' => $completedFlag,
                    ]);
                } else {
                    $completion = $habit->completions()->create([
                        'date' => $date,
                        'elapsed_seconds' => $elapsed,
                        'completed' => $completedFlag,
                    ]);
                }

                $habit->recalculateStats();

                return $completion;
            });
        } else {
            return response()->json(['message' => 'Unsupported habit type'], 400);
        }

        // Unlock achievements after change
        $unlocked = $achievementService->unlockFor($request->user());

        return response()->json([
            'completion' => new HabitCompletionResource($completion),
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
