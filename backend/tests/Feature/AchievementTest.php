<?php

namespace Tests\Feature;

use App\Models\Habit;
use App\Models\User;
use Carbon\Carbon;
use Tests\TestCase;

class AchievementTest extends TestCase
{
    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        // the tests must never touch the real database
        if (config('database.default') !== 'sqlite' || config('database.connections.sqlite.database') !== ':memory:') {
            $this->fail('These tests need sqlite in memory.');
        }

        $this->artisan('migrate');
        $this->travelTo(Carbon::parse('2026-12-28 12:00', 'Europe/Belgrade'));
        $this->user = User::factory()->create();
        $this->actingAs($this->user);
    }

    // done = how many days ago it was done. $type and $day are for a count or a timer
    private function habit(string $created, array $done, array $type = ['type' => 'check'], array $day = []): Habit
    {
        $habit = $this->user->habits()->create(['name' => 'Test', ...$type]);
        $habit->created_at = Carbon::parse($created, 'Europe/Belgrade')->utc();
        $habit->save();
        foreach ($done as $daysAgo) {
            $habit->completions()->create([
                'date' => Carbon::today('Europe/Belgrade')->subDays($daysAgo)->toDateString(),
                'completed' => true,
                ...$day,
            ]);
        }

        return $habit;
    }

    private function countHabit(array $done, array $day = ['progress' => 8]): Habit
    {
        return $this->habit('2026-09-01', $done, ['type' => 'metric', 'target' => 8, 'unit' => 'glasses'], $day);
    }

    private function timerHabit(array $done, int $seconds): Habit
    {
        return $this->habit('2026-09-01', $done, ['type' => 'timer', 'target' => 20], ['elapsed_seconds' => $seconds]);
    }

    // saves today and returns the ids of the new awards
    private function complete(Habit $habit, array $values = []): array
    {
        $response = $this->postJson("/api/habits/{$habit->id}/complete", ['date' => '2026-12-28', ...$values])->assertOk();

        return array_column($response->json('unlocked_achievements'), 'id');
    }

    private function assertLocked(string $id, int $progress): void
    {
        $this->assertNull($this->award($id)['unlocked_at']);
        $this->assertSame($progress, $this->award($id)['progress']);
    }

    // the days it is for, 1 = Monday. Today is a Monday
    private function plan(Habit $habit, array $days, string $from = '2026-01-01'): void
    {
        $habit->schedule = [...($habit->schedule ?? []), ['from' => $from, 'days' => $days]];
        $habit->save();
    }

    private function award(string $id): array
    {
        return collect($this->getJson('/api/achievements')->assertOk()->json('data'))->firstWhere('id', $id);
    }

    public function test_new_user_has_no_awards(): void
    {
        $awards = $this->getJson('/api/achievements')->assertOk()->json('data');

        $this->assertCount(12, $awards);
        foreach ($awards as $award) {
            $this->assertNull($award['unlocked_at']);
            $this->assertSame(0, $award['progress']);
        }
    }

    public function test_streak_counts_one_habit_only(): void
    {
        $this->habit('2026-12-01', range(0, 7));
        $this->habit('2026-12-01', range(8, 14));

        $this->assertNull($this->award('streak15')['unlocked_at']);
        $this->assertSame(8, $this->award('streak15')['progress']);
    }

    public function test_opening_awards_unlocks_what_was_reached_before(): void
    {
        $this->habit('2026-11-01', range(10, 24));

        $this->assertNotNull($this->award('streak15')['unlocked_at']);
        $this->assertSame(0, $this->award('streak30')['progress']);
    }

    public function test_progress_waits_until_today_is_over(): void
    {
        $this->habit('2026-12-01', [1, 2, 3]);
        $this->assertSame(3, $this->award('streak15')['progress']);

        $this->travel(1)->days();
        $this->assertSame(0, $this->award('streak15')['progress']);
    }

    public function test_new_habit_does_not_break_old_perfect_days(): void
    {
        $this->habit('2026-12-01', range(1, 6));
        $this->habit('2026-12-28 09:00', []);
        $this->assertSame(6, $this->award('perfectWeek')['progress']);
    }

    public function test_perfect_day_needs_every_habit(): void
    {
        $this->habit('2026-12-01', range(0, 6));
        $this->habit('2026-12-01', [0, 1, 3, 4, 5, 6]);

        $this->assertNull($this->award('perfectWeek')['unlocked_at']);
        $this->assertSame(2, $this->award('perfectWeek')['progress']);
    }

    public function test_days_are_in_kosovo_time(): void
    {
        // 00:30 on the 28th here is still the 27th in UTC
        $this->travelTo(Carbon::parse('2026-12-28 00:30', 'Europe/Belgrade'));
        $this->habit('2026-12-01', range(0, 5));
        $this->habit('2026-12-28 00:15', [0]);

        $this->assertSame(6, $this->award('perfectWeek')['progress']);
        $this->assertSame(6, $this->award('streak15')['progress']);
    }

    public function test_earned_award_stays_after_undo_reset_and_delete(): void
    {
        $habit = $this->habit('2026-12-01', range(1, 14));
        $url = "/api/habits/{$habit->id}";

        $unlocked = $this->postJson("$url/complete", ['date' => '2026-12-28'])->json('unlocked_achievements');
        $this->assertContains('streak15', array_column($unlocked, 'id'));

        $this->postJson("$url/complete", ['date' => '2026-12-28'])->assertOk();
        $this->assertNotNull($this->award('streak15')['unlocked_at']);
        $this->deleteJson("$url/reset")->assertOk();
        $this->assertNotNull($this->award('streak15')['unlocked_at']);
        $this->deleteJson($url)->assertNoContent();
        $this->assertNotNull($this->award('streak15')['unlocked_at']);
        $this->assertSame(15, $this->award('streak15')['progress']);
    }

    public function test_total_counts_check_offs(): void
    {
        $this->habit('2026-09-01', range(0, 59));
        $this->habit('2026-09-01', range(0, 38));
        $this->assertSame(99, $this->award('hundred')['progress']);

        $this->habit('2026-09-01', [0]);
        $this->assertNotNull($this->award('hundred')['unlocked_at']);
    }

    public function test_a_day_off_does_not_break_a_streak_or_add_to_it(): void
    {
        // Monday, Wednesday and Friday since the 14th, and once on a Saturday
        $habit = $this->habit('2026-12-01', [3, 5, 7, 10, 12, 14, 2]);
        $this->plan($habit, [1, 3, 5]);
        $this->assertSame(6, $this->award('streak15')['progress']); // today is open
        $this->assertSame(7, $this->award('hundred')['progress']);

        $habit->completions()->whereDate('date', '2026-12-23')->delete();
        $this->assertSame(1, $this->award('streak15')['progress']);
    }

    public function test_today_off_keeps_the_streak(): void
    {
        $habit = $this->habit('2026-12-01', [0, 1, 2, 8, 9]);
        $this->plan($habit, [6, 7]);

        $this->assertSame(4, $this->award('streak15')['progress']);
    }

    public function test_new_days_do_not_change_an_old_streak(): void
    {
        $habit = $this->habit('2026-11-01', range(1, 14));
        $this->plan($habit, [2], '2026-12-28');

        $this->assertSame(14, $this->award('streak15')['progress']);
        $this->assertNull($this->award('streak15')['unlocked_at']);
    }

    public function test_a_check_on_a_day_off_does_not_unlock_a_streak(): void
    {
        $habit = $this->habit('2026-11-01', range(1, 14));
        $this->plan($habit, [2], '2026-12-28');

        $this->postJson("/api/habits/{$habit->id}/complete", ['date' => '2026-12-28'])->assertOk();
        $this->assertNull($this->award('streak15')['unlocked_at']);
        $this->assertSame(15, $this->award('hundred')['progress']);
    }

    public function test_perfect_days_need_only_the_planned_habits(): void
    {
        $this->habit('2026-12-01', range(0, 6));
        $weekend = $this->habit('2026-12-01', [1, 2]);
        $this->plan($weekend, [6, 7]);

        $this->assertNotNull($this->award('perfectWeek')['unlocked_at']);
    }

    public function test_a_day_with_nothing_planned_is_skipped(): void
    {
        // the last three Mondays, Wednesdays and Fridays
        $habit = $this->habit('2026-12-01', [0, 3, 5, 7, 10, 12]);
        $this->plan($habit, [1, 3, 5]);
        $this->assertSame(6, $this->award('perfectWeek')['progress']);

        $habit->completions()->create(['date' => '2026-12-27', 'completed' => true]);
        $this->assertSame(6, $this->award('perfectWeek')['progress']);
    }

    public function test_a_started_count_is_not_a_check_off(): void
    {
        $habit = $this->habit('2026-12-01', []);
        $habit->completions()->create(['date' => '2026-12-28', 'completed' => false, 'progress' => 3]);

        $this->assertSame(0, $this->award('first')['progress']);
    }

    public function test_goal_getter_needs_50_finished_counts(): void
    {
        $this->habit('2026-09-01', range(0, 9)); // a check is not a count
        $this->countHabit([60], ['completed' => false, 'progress' => 3]); // only started
        $count = $this->countHabit(range(1, 49));
        $this->assertLocked('goals50', 49);

        $this->assertSame([], $this->complete($count, ['progress' => 7]));
        $this->assertSame(['goals50'], $this->complete($count, ['progress' => 8]));
        $this->assertSame([], $this->complete($count, ['progress' => 0]));
        $count->delete();
        $this->assertNotNull($this->award('goals50')['unlocked_at']);
        $this->assertSame(50, $this->award('goals50')['progress']);
    }

    public function test_deep_focus_needs_10_full_hours(): void
    {
        $this->timerHabit([1], 30000);
        $timer = $this->timerHabit([2], 5999);
        $this->assertLocked('focus10', 9); // one second is missing

        $this->assertSame(['focus10'], $this->complete($timer, ['elapsed_seconds' => 1]));
        $this->assertSame(10, $this->award('focus10')['progress']);
    }

    public function test_half_thousand_and_one_thousand(): void
    {
        $this->habit('2026-09-01', range(1, 250));
        $habit = $this->habit('2026-09-01', range(1, 249));
        $this->assertLocked('check500', 499);
        $this->assertSame(['check500'], $this->complete($habit));
        $this->assertLocked('check1000', 500);

        $this->habit('2026-09-01', range(1, 250));
        $habit = $this->habit('2026-09-01', range(1, 249));
        $this->assertLocked('check1000', 999);
        $this->assertSame(['check1000'], $this->complete($habit));
    }

    public function test_hundred_days_and_full_year(): void
    {
        $habit = $this->habit('2026-09-01', range(1, 99));
        $this->assertLocked('streak100', 99);
        $this->assertContains('streak100', $this->complete($habit));
        $this->assertLocked('streak365', 100);

        $habit = $this->habit('2025-12-01', range(1, 364));
        $this->assertLocked('streak365', 364);
        $this->assertContains('streak365', $this->complete($habit));
    }

    public function test_many_awards_at_once(): void
    {
        $count = $this->countHabit(range(1, 59));
        $this->timerHabit(range(1, 30), 1200);

        $this->assertSame(
            ['first', 'streak15', 'streak30', 'perfectWeek', 'perfectMonth', 'goals50', 'focus10'],
            $this->complete($count, ['progress' => 8])
        );
        $this->assertSame([], $this->complete($count, ['progress' => 8]));
        $this->assertSame(7, $this->user->achievements()->count());
    }

    public function test_a_new_type_does_not_lose_counts_or_hours(): void
    {
        $count = $this->countHabit(range(1, 49));
        $timer = $this->timerHabit([1], 32400);
        $types = [
            ['type' => 'check'],
            ['type' => 'timer', 'target' => 25],
            ['type' => 'metric', 'target' => 20, 'unit' => 'pages'],
        ];
        foreach ($types as $type) {
            $this->patchJson("/api/habits/{$count->id}", $type)->assertOk();
            $this->patchJson("/api/habits/{$timer->id}", $type)->assertOk();
            $this->assertLocked('goals50', 49);
            $this->assertLocked('focus10', 9);
        }

        $this->assertContains('goals50', $this->complete($count, ['progress' => 20]));
    }
}
