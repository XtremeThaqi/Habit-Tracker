<?php

namespace Tests\Feature;

use App\Models\Habit;
use App\Models\User;
use Carbon\Carbon;
use Tests\TestCase;

class HabitTest extends TestCase
{
    private const TODAY = '2026-12-28'; // a Monday

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo(Carbon::parse(self::TODAY.' 12:00', 'Europe/Belgrade'));
        $this->actingAs(User::factory()->create());
    }

    private function create(array $values = []): int
    {
        return $this->postJson('/api/habits', ['name' => 'Test', 'emoji' => 'book', ...$values])->assertCreated()->json('data.id');
    }

    private function createCount(int $target = 8): int
    {
        return $this->create(['type' => 'metric', 'target' => $target, 'unit' => 'glasses']);
    }

    private function schedule(int $id): ?array
    {
        return collect($this->getJson('/api/habits')->json('data'))->firstWhere('id', $id)['schedule'];
    }

    // days

    public function test_a_habit_is_for_every_day_without_a_schedule(): void
    {
        $id = $this->create();
        $this->assertNull($this->schedule($id));
        $this->assertNull($this->schedule($this->create(['days' => [7, 6, 5, 4, 3, 2, 1]])));

        foreach (range(0, 6) as $day) {
            $this->assertTrue(Habit::find($id)->isPlannedOn(Carbon::parse(self::TODAY)->addDays($day)->toDateString()));
        }
    }

    public function test_new_days_count_from_today_and_old_days_stay(): void
    {
        $id = $this->create();
        $this->travel(-10)->days();
        $this->patchJson("/api/habits/$id", ['days' => [5, 1, 3]])->assertOk();
        $this->travel(10)->days();
        $this->patchJson("/api/habits/$id", ['days' => [6, 7]])->assertOk();

        $this->assertEquals([
            ['from' => '2026-12-18', 'days' => [1, 3, 5]],
            ['from' => '2026-12-28', 'days' => [6, 7]],
        ], $this->schedule($id));

        $habit = Habit::find($id);
        $this->assertTrue($habit->isPlannedOn('2026-12-17')); // a Thursday, still every day
        $this->assertTrue($habit->isPlannedOn('2026-12-18'));
        $this->assertFalse($habit->isPlannedOn('2026-12-20'));
        $this->assertTrue($habit->isPlannedOn('2026-12-21'));
        $this->assertFalse($habit->isPlannedOn('2026-12-28'));
        $this->assertTrue($habit->isPlannedOn('2027-01-02'));
    }

    public function test_days_changed_twice_on_one_day_are_one_entry(): void
    {
        $id = $this->create(['days' => [1]]);
        $this->patchJson("/api/habits/$id", ['days' => [2]])->assertOk();
        $this->assertEquals([['from' => self::TODAY, 'days' => [2]]], $this->schedule($id));
    }

    public function test_the_same_days_change_nothing(): void
    {
        $id = $this->create();
        $this->patchJson("/api/habits/$id", ['days' => [1, 2, 3, 4, 5, 6, 7]])->assertOk();
        $this->assertNull($this->schedule($id));

        $id = $this->create(['days' => [1, 3]]);
        $this->travel(3)->days();
        $this->patchJson("/api/habits/$id", ['days' => [3, 1]])->assertOk();
        $this->patchJson("/api/habits/$id", ['name' => 'New name'])->assertOk();
        $this->assertCount(1, $this->schedule($id));
    }

    public function test_wrong_days_are_refused(): void
    {
        foreach ([[], [0], [8], [1, 1], ['Monday'], 'Monday', null] as $days) {
            $this->postJson('/api/habits', ['name' => 'Test', 'emoji' => 'book', 'days' => $days])->assertUnprocessable();
        }
    }

    // type and goal

    public function test_goals_have_limits(): void
    {
        $count = ['type' => 'metric', 'unit' => 'km'];
        $wrong = [
            [...$count, 'target' => 0], [...$count, 'target' => 100000], [...$count, 'target' => 1.5], $count,
            ['type' => 'metric', 'target' => 5], ['type' => 'metric', 'target' => 5, 'unit' => 'thirteen char'],
            ['type' => 'timer', 'target' => 0], ['type' => 'timer', 'target' => 1000], ['type' => 'timer'],
        ];
        foreach ($wrong as $values) {
            $this->postJson('/api/habits', ['name' => 'Test', 'emoji' => 'book', ...$values])->assertUnprocessable();
        }

        foreach ([1, 99999] as $target) {
            $this->create([...$count, 'target' => $target]);
        }
        foreach ([1, 999] as $target) {
            $this->create(['type' => 'timer', 'target' => $target]);
        }
        $this->patchJson('/api/habits/'.$this->create(), ['type' => 'timer'])->assertUnprocessable();
    }

    public function test_a_count_without_a_goal_is_a_check(): void
    {
        $id = $this->create();
        Habit::whereKey($id)->update(['type' => 'metric']);

        $this->postJson("/api/habits/$id/complete")->assertOk()->assertJsonPath('completion.completed', true);
        $this->postJson("/api/habits/$id/complete")->assertOk()->assertJsonPath('completion', null);
    }

    public function test_a_check_sent_twice_stays_as_it_is(): void
    {
        $id = $this->create();
        foreach ([true, true, false, false] as $completed) {
            $this->postJson("/api/habits/$id/complete", ['completed' => $completed])->assertOk();
            $this->assertDatabaseCount('habit_completions', $completed ? 1 : 0);
        }
    }

    public function test_wrong_values_are_refused(): void
    {
        foreach ([['emoji' => ''], ['emoji' => null], ['name' => ['Test']]] as $values) {
            $this->postJson('/api/habits', ['name' => 'Test', 'emoji' => 'book', ...$values])->assertUnprocessable();
        }

        $id = $this->create();
        $this->patchJson("/api/habits/$id", ['emoji' => ''])->assertUnprocessable();
        $this->patchJson("/api/habits/$id", ['name' => 'New name'])->assertOk()->assertJsonPath('data.emoji', 'book');
    }

    public function test_only_days_of_the_last_year_can_be_checked(): void
    {
        $url = '/api/habits/'.$this->create(['type' => 'timer', 'target' => 25]).'/complete';
        foreach (['0001-01-01', '2025-12-01', '2026-12-30', '9999-12-31'] as $date) {
            $this->postJson($url, ['date' => $date, 'elapsed_seconds' => 60])->assertUnprocessable();
        }
        $this->postJson($url, ['elapsed_seconds' => 60, 'done_at' => '1900-01-01'])->assertUnprocessable();

        // the 29th has already started in Asia
        foreach (['2026-12-29', self::TODAY, '2026-01-05'] as $date) {
            $this->postJson($url, ['date' => $date, 'elapsed_seconds' => 60])->assertOk();
        }
    }

    // count

    public function test_a_count_goes_up_down_and_to_zero(): void
    {
        $url = '/api/habits/'.$this->createCount().'/complete';

        foreach ([1 => false, 7 => false, 8 => true, 5 => false] as $progress => $completed) {
            $this->postJson($url, ['progress' => $progress])->assertOk()
                ->assertJsonPath('completion.progress', $progress)
                ->assertJsonPath('completion.completed', $completed);
        }

        $this->postJson($url, ['progress' => 0])->assertOk()->assertJsonPath('completion', null);
        $this->postJson($url, ['progress' => 0])->assertOk()->assertJsonPath('completion', null);
        $this->assertDatabaseCount('habit_completions', 0);
        $this->postJson($url)->assertUnprocessable();
        $this->postJson($url, ['progress' => -1])->assertUnprocessable();
    }

    public function test_the_time_is_when_the_goal_was_reached(): void
    {
        $this->freezeSecond();
        $url = '/api/habits/'.$this->createCount(2).'/complete';
        $this->postJson($url, ['progress' => 1])->assertOk();
        $this->travel(3)->hours();
        $time = now()->toISOString();

        $this->postJson($url, ['progress' => 2])->assertJsonPath('completion.created_at', $time);
        $this->travel(1)->hours();
        $this->postJson($url, ['progress' => 2])->assertJsonPath('completion.created_at', $time);
        $this->getJson('/api/habits')->assertJsonPath('data.0.completions.0.created_at', $time);
    }

    public function test_a_new_goal_checks_only_today_again(): void
    {
        $id = $this->createCount();
        foreach (['2026-12-27' => 8, self::TODAY => 8] as $date => $progress) {
            $this->postJson("/api/habits/$id/complete", ['date' => $date, 'progress' => $progress])->assertOk();
        }

        $completed = fn (int $target) => collect(
            $this->patchJson("/api/habits/$id", ['type' => 'metric', 'target' => $target, 'unit' => 'glasses'])->assertOk()->json('data.completions')
        )->pluck('completed', 'date')->all();

        $this->assertSame(['2026-12-27' => true, self::TODAY => false], $completed(10));
        $this->assertSame(['2026-12-27' => true, self::TODAY => true], $completed(6));
    }

    public function test_a_new_type_keeps_what_is_done(): void
    {
        $id = $this->create();
        $this->postJson("/api/habits/$id/complete")->assertOk();
        $types = [
            ['type' => 'metric', 'target' => 8, 'unit' => 'pages'],
            ['type' => 'metric', 'target' => 9, 'unit' => 'pages'],
            ['type' => 'timer', 'target' => 25],
            ['type' => 'check'],
        ];
        foreach ($types as $values) {
            $this->patchJson("/api/habits/$id", $values)->assertOk()->assertJsonPath('data.completions.0.completed', true);
        }
    }

    public function test_a_started_count_can_be_checked_after_it_became_a_check(): void
    {
        $id = $this->createCount();
        $this->postJson("/api/habits/$id/complete", ['progress' => 3])->assertOk();
        $this->patchJson("/api/habits/$id", ['type' => 'check'])->assertOk()->assertJsonPath('data.completions.0.completed', false);

        $this->postJson("/api/habits/$id/complete")->assertOk()->assertJsonPath('completion.completed', true);
        $this->postJson("/api/habits/$id/complete")->assertOk()->assertJsonPath('completion', null);
    }

    public function test_a_big_count_is_saved(): void
    {
        $url = '/api/habits/'.$this->createCount(99999).'/complete';

        foreach ([6200 => false, 99999 => true] as $progress => $completed) {
            $this->postJson($url, ['progress' => $progress])->assertOk()
                ->assertJsonPath('completion.progress', $progress)
                ->assertJsonPath('completion.completed', $completed);
        }
        $this->postJson($url, ['progress' => 100000])->assertUnprocessable();
    }

    // timer

    public function test_a_long_timer_is_saved(): void
    {
        $url = '/api/habits/'.$this->create(['type' => 'timer', 'target' => 999]).'/complete';
        $this->postJson($url, ['elapsed_seconds' => 59940])->assertOk()->assertJsonPath('completion.elapsed_seconds', 59940);
        $this->postJson($url, ['elapsed_seconds' => 59941])->assertUnprocessable();
    }

    public function test_a_timer_is_done_and_undone(): void
    {
        $this->freezeSecond();
        $url = '/api/habits/'.$this->create(['type' => 'timer', 'target' => 25]).'/complete';
        $this->postJson($url)->assertOk()->assertJsonPath('completion', null);

        $this->postJson($url, ['elapsed_seconds' => 1500])->assertOk()
            ->assertJsonPath('completion.completed', true)
            ->assertJsonPath('completion.elapsed_seconds', 1500);
        $this->postJson($url)->assertOk()->assertJsonPath('completion', null);
        $this->assertDatabaseCount('habit_completions', 0);

        // over while the app was closed
        $over = now()->subHours(14);
        $this->postJson($url, ['date' => '2026-12-27', 'elapsed_seconds' => 1500, 'done_at' => $over->toISOString()])->assertOk()
            ->assertJsonPath('completion.date', '2026-12-27')
            ->assertJsonPath('completion.created_at', $over->toISOString());
    }

    public function test_a_user_can_have_100_habits(): void
    {
        $user = User::factory()->create();
        $user->habits()->createMany(array_fill(0, 99, ['name' => 'Test', 'emoji' => 'book']));
        $this->actingAs($user);

        $this->create();
        $this->postJson('/api/habits', ['name' => 'Test', 'emoji' => 'book'])->assertUnprocessable();
        $this->actingAs(User::factory()->create());
        $this->create();
    }

    public function test_somebody_elses_habit_is_not_found(): void
    {
        $count = $this->createCount();
        $timer = $this->create(['type' => 'timer', 'target' => 25]);
        $this->actingAs(User::factory()->create());

        $this->postJson("/api/habits/$count/complete", ['progress' => 3])->assertNotFound();
        $this->postJson("/api/habits/$count/complete")->assertNotFound();
        $this->postJson("/api/habits/$timer/complete", ['elapsed_seconds' => 60])->assertNotFound();
        $this->patchJson("/api/habits/$count", ['days' => [1]])->assertNotFound();
        $this->assertDatabaseCount('habit_completions', 0);
    }
}
