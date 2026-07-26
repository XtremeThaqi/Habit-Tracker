<?php

namespace App\Services;

use App\Models\User;
use App\Models\UserAchievement;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class AchievementService
{
    public const DEFINITIONS = [

        [
            "id" => "first",
            "emoji" => "🌱",
            "title" => "First Step",
            "subtitle" => "Your journey begins.",
            "type" => "total",
            "goal" => 1,
        ],

        [
            "id" => "streak15",
            "emoji" => "🔥",
            "title" => "Consistency Master",
            "subtitle" => "Reach a 15-day streak.",
            "type" => "streak",
            "goal" => 15,
        ],

        [
            "id" => "streak30",
            "emoji" => "🏆",
            "title" => "Habit Champion",
            "subtitle" => "Reach a 30-day streak.",
            "type" => "streak",
            "goal" => 30,
        ],

        [
            "id" => "hundred",
            "emoji" => "💎",
            "title" => "Unstoppable",
            "subtitle" => "Reach 100 completions.",
            "type" => "total",
            "goal" => 100,
        ],

        [
            "id" => "perfectWeek",
            "emoji" => "⚡",
            "title" => "Perfect Week",
            "subtitle" => "Complete every habit for 7 days.",
            "type" => "perfectWeek",
            "goal" => 7,
        ],

        [
            "id" => "perfectMonth",
            "emoji" => "📅",
            "title" => "Perfect Month",
            "subtitle" => "Complete every habit for 30 days.",
            "type" => "perfectMonth",
            "goal" => 30,
        ],

    ];



    public function unlockFor(User $user): Collection
    {
        $habits = $user
            ->habits()
            ->with("completions")
            ->get();


        $habitCount = $habits->count();



        $completions = $habits
            ->flatMap(
                fn($habit) =>
                $habit->completions
                    ->where("completed", true)
            );



        $dates = $this->getCompletionDates(
            $completions
        );



        $perfectDates =
            $this->getPerfectCompletionDates(
                $completions,
                $habitCount
            );



        $progress = [

            "total" =>
            $completions->count(),


            "streak" =>
            $this->longestStreak(
                $dates
            ),


            "perfectWeek" =>
            $this->longestStreak(
                $perfectDates
            ),


            "perfectMonth" =>
            $this->longestStreak(
                $perfectDates
            ),

        ];



        $existingAchievements = $user
            ->achievements()
            ->pluck(
                "achievement_id"
            )
            ->toArray();



        return collect(self::DEFINITIONS)

            ->filter(
                fn(array $achievement) =>
                !in_array(
                    $achievement["id"],
                    $existingAchievements,
                    true
                )
            )


            ->filter(
                fn(array $achievement) =>
                $progress[$achievement["type"]]
                    >=
                    $achievement["goal"]
            )


            ->map(
                function (array $achievement) use ($user): array {

                    $unlock =
                        UserAchievement::firstOrCreate(
                            [
                                "user_id" =>
                                $user->id,

                                "achievement_id" =>
                                $achievement["id"],
                            ],
                            [
                                "unlocked_at" =>
                                now(),
                            ]
                        );


                    return [

                        ...$achievement,


                        "unlocked_at" =>
                        $unlock
                            ->unlocked_at
                            ?->toISOString(),

                    ];
                }
            )


            ->values();
    }




    private function getCompletionDates(
        Collection $completions
    ): Collection {

        return $completions

            ->pluck("date")

            ->map(
                fn($date) =>
                $date->toDateString()
            )

            ->unique()

            ->sort()

            ->values();
    }




    private function getPerfectCompletionDates(
        Collection $completions,
        int $habitCount
    ): Collection {

        if ($habitCount === 0) {
            return collect();
        }


        return $completions

            ->groupBy(
                fn($completion) =>
                $completion->date
                    ->toDateString()
            )


            ->filter(
                fn($items) =>
                $items
                    ->pluck("habit_id")
                    ->unique()
                    ->count()
                    ===
                    $habitCount
            )


            ->keys()

            ->sort()

            ->values();
    }




    private function longestStreak(
        Collection $dates
    ): int {

        $longest = 0;

        $current = 0;

        $previous = null;



        foreach ($dates as $date) {


            if (
                $previous &&
                Carbon::parse($previous)
                ->addDay()
                ->toDateString()
                ===
                $date
            ) {

                $current++;
            } else {

                $current = 1;
            }

            $longest =
                max(
                    $longest,
                    $current
                );

            $previous = $date;
        }

        return $longest;
    }
}
