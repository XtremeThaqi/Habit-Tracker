<?php

namespace Tests\Feature;

use App\Models\Habit;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class DemoTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo(Carbon::parse('2026-12-28 12:00', 'Europe/Belgrade')); // a Monday
    }

    // makes a demo and returns its user and token
    private function demo(): array
    {
        $response = $this->postJson('/api/demo')->assertCreated();

        return [User::findOrFail($response->json('user.id')), $response->json('token')];
    }

    // the test keeps the last user, so it has to forget it before the next request
    private function requestAs(string $token, string $method, string $url)
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token)->json($method, $url);
    }

    private function normalUser(): User
    {
        $user = User::factory()->create(['created_at' => now()->subYear()]);
        $user->createToken('mobile-app');
        $user->habits()->create(['name' => 'Read'])->completions()->create(['date' => '2026-12-27']);

        return $user;
    }

    private function assertUntouched(User $user): void
    {
        $this->assertModelExists($user);
        $this->assertSame(1, $user->tokens()->count());
        $this->assertSame(1, $user->habits()->withCount('completions')->first()->completions_count);
    }

    public function test_a_demo_has_six_habits_and_works_like_a_login(): void
    {
        [$user, $token] = $this->demo();

        $this->requestAs($token, 'GET', '/api/profile')->assertOk()->assertJsonPath('data.name', 'Demo');
        $habits = collect($this->requestAs($token, 'GET', '/api/habits')->assertOk()->json('data'));
        $this->assertSame(
            ['Drink water', 'Read', 'Walk', 'Study C++', 'No phone in bed', 'Gym'],
            $habits->pluck('name')->all()
        );
        $this->assertSame([8, 10, 10000, 25, null, null], $habits->pluck('target')->all());
        $this->assertStringEndsWith('.invalid', $user->email);
        $this->assertEquals([['from' => '2026-10-29', 'days' => [1, 3, 5]]], $habits->last()['schedule']);
    }

    public function test_some_habits_are_done_today_and_some_are_open(): void
    {
        [$user] = $this->demo();

        $today = $user->habits()->with(['completions' => fn ($query) => $query->whereDate('date', '2026-12-28')])->get();
        $done = $today->filter(fn (Habit $habit) => $habit->completions->first()?->completed);
        $this->assertEqualsCanonicalizing(['Read', 'No phone in bed'], $done->pluck('name')->all());
        $this->assertSame(6, $today->firstWhere('name', 'Drink water')->completions->first()->progress);
    }

    public function test_the_days_look_right_on_every_weekday(): void
    {
        foreach (range(0, 6) as $day) {
            $this->travelTo(Carbon::parse('2026-12-28 00:30', 'Europe/Belgrade')->addDays($day));
            [$user] = $this->demo();

            foreach ($user->habits()->with('completions')->get() as $habit) {
                $this->assertGreaterThan($habit->name === 'Gym' ? 15 : 45, $habit->completions->where('completed', true)->count());
                foreach ($habit->completions as $completion) {
                    $this->assertTrue($habit->isPlannedOn($completion->date->toDateString()));
                    $this->assertTrue($completion->created_at->lte(now()));
                }
            }
        }
    }

    public function test_earned_awards_are_unlocked_without_a_message(): void
    {
        [$user, $token] = $this->demo();
        $earned = ['first', 'streak15', 'hundred', 'goals50', 'focus10'];
        $this->assertEqualsCanonicalizing($earned, $user->achievements()->pluck('achievement_id')->all());

        $walk = $user->habits()->firstWhere('name', 'Walk');
        $this->withToken($token)->postJson("/api/habits/{$walk->id}/complete", ['progress' => 10000])
            ->assertOk()
            ->assertJsonPath('unlocked_achievements', []);
    }

    public function test_the_check_offs_are_saved_with_one_insert(): void
    {
        DB::enableQueryLog();
        $this->demo();

        $inserts = collect(DB::getQueryLog())->pluck('query')->filter(fn (string $query) => str_starts_with($query, 'insert'));
        $this->assertCount(5, $inserts); // the user, the habits, the days, the awards and the token
    }

    public function test_only_five_demos_in_a_minute_for_each_person(): void
    {
        foreach (range(1, 5) as $try) {
            $this->demo();
        }

        $this->postJson('/api/demo')->assertTooManyRequests();
        $this->postJson('/api/login')->assertUnprocessable(); // log in has its own limit
        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.9'])->postJson('/api/demo')->assertCreated();
    }

    public function test_two_demos_do_not_see_each_other(): void
    {
        [$first, $firstToken] = $this->demo();
        [$second, $secondToken] = $this->demo();
        $this->assertNotSame($first->email, $second->email);

        $id = $first->habits()->first()->id;
        $this->requestAs($secondToken, 'DELETE', "/api/habits/$id")->assertNotFound();
        $this->requestAs($secondToken, 'DELETE', '/api/habits/delete-all')->assertOk();
        $this->assertCount(6, $this->requestAs($firstToken, 'GET', '/api/habits')->json('data'));
    }

    public function test_a_demo_is_over_after_one_day(): void
    {
        [, $token] = $this->demo();

        $this->travel(23)->hours();
        $this->requestAs($token, 'GET', '/api/profile')->assertOk();
        $this->travel(61)->minutes();
        $this->requestAs($token, 'GET', '/api/profile')->assertUnauthorized();
    }

    public function test_a_new_demo_deletes_only_old_demos(): void
    {
        $normal = $this->normalUser();
        [$old] = $this->demo();
        $this->travel(20)->hours();
        [$running] = $this->demo();
        $this->travel(5)->hours();
        [$new] = $this->demo();

        $this->assertModelMissing($old);
        $this->assertSame(0, $old->tokens()->count());
        $this->assertSame(0, $old->habits()->count());
        $this->assertSame(0, $old->achievements()->count());
        $this->assertModelExists($running);
        $this->assertModelExists($new);
        $this->assertSame(1, $running->tokens()->count());
        $this->assertUntouched($normal);
    }

    public function test_the_command_at_the_start_deletes_only_old_demos(): void
    {
        $normal = $this->normalUser();
        [$old] = $this->demo();
        $this->artisan('demos:delete')->assertSuccessful();
        $this->assertModelExists($old);

        $this->travel(2)->days();
        $this->artisan('demos:delete')->assertSuccessful();
        $this->artisan('demos:delete')->assertSuccessful(); // nothing left
        $this->assertModelMissing($old);
        $this->assertDatabaseCount('habit_completions', 1);
        $this->assertUntouched($normal);
    }

    public function test_log_out_deletes_a_demo_but_never_a_normal_user(): void
    {
        $normal = $this->normalUser();
        $phone = $normal->createToken('mobile-app')->plainTextToken;
        [$demo, $token] = $this->demo();
        [$other] = $this->demo();

        $this->requestAs($token, 'POST', '/api/logout')->assertOk();
        $this->assertModelMissing($demo);
        $this->assertSame(0, $demo->tokens()->count());
        $this->assertModelExists($other);
        $this->requestAs($token, 'GET', '/api/profile')->assertUnauthorized();

        $this->requestAs($phone, 'POST', '/api/logout')->assertOk();
        $this->assertUntouched($normal);
    }

    public function test_nobody_can_turn_a_normal_user_into_a_demo(): void
    {
        Http::fake(); // no leaked password
        $values = ['name' => 'Me', 'email' => 'me@example.com', 'password' => 'password1', 'password_confirmation' => 'password1'];
        $id = $this->postJson('/api/register', [...$values, 'demo_until' => '2020-01-01'])->assertCreated()->json('user.id');

        $this->artisan('demos:delete')->assertSuccessful();
        $this->assertFalse(User::findOrFail($id)->isDemo());
    }
}
