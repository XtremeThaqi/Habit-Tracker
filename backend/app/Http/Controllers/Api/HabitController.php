<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreHabitRequest;
use App\Http\Requests\UpdateHabitRequest;
use App\Http\Resources\HabitResource;
use App\Models\Habit;
use Illuminate\Http\Request;

class HabitController extends Controller
{
    public function index(Request $request)
    {
        return HabitResource::collection($request->user()->habits()->latest()->get());
    }

    public function store(StoreHabitRequest $request): HabitResource
    {
        $habit = $request->user()->habits()->create($request->validated());

        return new HabitResource($habit);
    }

    public function show(Request $request, Habit $habit): HabitResource
    {
        $habit = $request->user()->habits()->findOrFail($habit->id);

        return new HabitResource($habit);
    }

    public function update(UpdateHabitRequest $request, Habit $habit): HabitResource
    {
        $habit = $request->user()->habits()->findOrFail($habit->id);
        $habit->update($request->validated());

        return new HabitResource($habit->refresh());
    }

    public function destroy(Request $request, Habit $habit)
    {
        $request->user()->habits()->findOrFail($habit->id)->delete();

        return response()->noContent();
    }
}
