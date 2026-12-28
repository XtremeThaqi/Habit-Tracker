<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompleteHabitRequest;
use App\Http\Resources\HabitCompletionResource;
use App\Models\Habit;
use App\Models\HabitCompletion;
use App\Services\AchievementService;
use Carbon\Carbon;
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
        if ($habit->kind() === 'metric') {
            $request->validate(['progress' => 'required']);
        }

        $date = $validated["date"] ?? now(AchievementService::TIMEZONE)->toDateString();

        $completion = DB::transaction(fn () => $this->saveDay($habit, $date, $validated));

        // Unlock achievements after change
        $unlocked = $achievementService->unlockFor($request->user());

        return response()->json([
            'completion' => $completion ? new HabitCompletionResource($completion) : null,
            'unlocked_achievements' => $unlocked,
        ]);
    }

    // changes one day of a habit. Returns null when nothing is left of it
    private function saveDay(Habit $habit, string $date, array $values): ?HabitCompletion
    {
        $day = $habit->completions()->whereDate('date', $date)->lockForUpdate()->first()
            ?? $habit->completions()->make(['date' => $date]);

        // a count sends its new number
        if ($habit->kind() === 'metric') {
            if ((int) $values['progress'] === 0) {
                $day->delete();

                return null;
            }
            $day->progress = $values['progress'];
            $day->setCompleted($day->progress >= $habit->target);

            return $day;
        }

        // a timer without its time is undone
        $isTimer = $habit->kind() === 'timer';
        $seconds = $values['elapsed_seconds'] ?? null;
        if ($isTimer ? $seconds === null : $day->completed) {
            $day->delete();

            return null;
        }

        if ($isTimer) {
            $day->elapsed_seconds = $seconds;
        }
        $day->setCompleted(true, isset($values['done_at']) ? Carbon::parse($values['done_at'])->utc()->min(now()) : null);

        return $day;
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
