<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompleteHabitRequest;
use App\Http\Resources\HabitCompletionResource;
use App\Models\Habit;
use App\Services\AchievementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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


        $date =
            $request->validated()["date"]
            ?? now()->toDateString();



        $completion =
            $habit->completions()
            ->whereDate(
                "date",
                $date
            )
            ->first();



        /*
        |--------------------------------------------------------------------------
        | Toggle completion off
        |--------------------------------------------------------------------------
        */

        if ($completion) {

            $completion->delete();


            return response()->json([
                "completion" => null,

                "unlocked_achievements" => [],
            ]);
        }



        /*
        |--------------------------------------------------------------------------
        | Create completion
        |--------------------------------------------------------------------------
        */

        $completion =
            $habit->completions()
            ->create([
                "date" => $date,

                "completed" => true,
            ]);



        /*
        |--------------------------------------------------------------------------
        | Check achievements
        |--------------------------------------------------------------------------
        */

        $unlocked =
            $achievementService->unlockFor(
                $request->user()
            );



        return response()->json([

            "completion" =>
            new HabitCompletionResource(
                $completion
            ),


            "unlocked_achievements" =>
            $unlocked,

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
