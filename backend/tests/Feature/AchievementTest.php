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

    // done = how many days ago it was done
    private function habit(string $created, array $done): Habit
    {
        $habit = $this->user->habits()->create(['name' => 'Test', 'type' => 'check']);
        $habit->created_at = Carbon::parse($created, 'Europe/Belgrade')->utc();
        $habit->save();
        foreach ($done as $daysAgo) {
            $habit->completions()->create([
                'date' => Carbon::today('Europe/Belgrade')->subDays($daysAgo)->toDateString(),
                'completed' => true,
            ]);
        }

        return $habit;
    }

    private function award(string $id): array
    {
        return collect($this->getJson('/api/achievements')->assertOk()->json('data'))->firstWhere('id', $id);
    }

    public function test_new_user_has_no_awards(): void
    {
        $awards = $this->getJson('/api/achievements')->assertOk()->json('data');

        $this->assertCount(6, $awards);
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
}
