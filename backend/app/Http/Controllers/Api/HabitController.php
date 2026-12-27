<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHabitRequest;
use App\Http\Requests\UpdateHabitRequest;
use App\Http\Resources\HabitResource;
use App\Models\Habit;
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
            ->create(
                $request->validated()
            );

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

        $habit->update(
            $request->validated()
        );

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

        $habit->recalculateStats();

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
