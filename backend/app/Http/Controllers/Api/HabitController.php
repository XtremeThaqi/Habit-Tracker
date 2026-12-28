<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHabitRequest;
use App\Http\Requests\UpdateHabitRequest;
use App\Http\Resources\HabitResource;
use App\Models\Habit;
use App\Services\AchievementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class HabitController extends Controller
{
    public function index(Request $request)
    {
        $habits = $request->user()
            ->habits()
            ->with("completions")
            ->latest()
            ->get();

        return HabitResource::collection(
            $habits
        );
    }

    public function store(
        StoreHabitRequest $request
    ): HabitResource {
        $habit = $request->user()
            ->habits()
            ->make(
                $request->validated()
            );

        $habit->changeDays($request->validated("days") ?? range(1, 7));
        $habit->save();

        $habit->load(
            "completions"
        );

        return new HabitResource(
            $habit
        );
    }

    public function show(
        Request $request,
        Habit $habit
    ): HabitResource {
        $habit = $request->user()
            ->habits()
            ->with("completions")
            ->findOrFail(
                $habit->id
            );

        return new HabitResource(
            $habit
        );
    }

    public function update(
        UpdateHabitRequest $request,
        Habit $habit
    ): HabitResource {
        $habit = $request->user()
            ->habits()
            ->findOrFail(
                $habit->id
            );

        $habit->fill(
            $request->validated()
        );

        if ($request->has("days")) {
            $habit->changeDays($request->validated("days"));
        }

        $newGoal = $habit->kind() === "metric" && ! $habit->isDirty("type") && $habit->isDirty("target");
        $habit->save();

        // only today is checked again, the old days stay as they are
        if ($newGoal) {
            $today = $habit->completions()
                ->whereDate("date", now(AchievementService::TIMEZONE)->toDateString())
                ->whereNotNull("progress")
                ->first();
            $today?->setCompleted($today->progress >= $habit->target);
        }

        $habit->load(
            "completions"
        );

        return new HabitResource(
            $habit->refresh()
        );
    }

    public function destroy(
        Request $request,
        Habit $habit
    ): Response {
        $habit = $request->user()
            ->habits()
            ->findOrFail(
                $habit->id
            );

        $habit->delete();

        return response()->noContent();
    }

    public function reset(
        Request $request,
        Habit $habit
    ): JsonResponse {
        $habit = $request->user()
            ->habits()
            ->findOrFail(
                $habit->id
            );

        $habit->completions()
            ->delete();

        $habit->load(
            "completions"
        );

        return response()->json([
            "message" =>
            "Habit reset successfully",
            "habit" =>
            new HabitResource($habit),
        ]);
    }

    public function destroyAll(
        Request $request
    ): JsonResponse {
        $request->user()
            ->habits()
            ->delete();

        return response()->json([
            "message" =>
            "All habits deleted successfully",
        ]);
    }
}
