<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class AccountTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // the tests must never touch the real database
        if (config('database.default') !== 'sqlite' || config('database.connections.sqlite.database') !== ':memory:') {
            $this->fail('These tests need sqlite in memory.');
        }

        $this->artisan('migrate');
    }

    public function test_deleting_an_account_deletes_its_tokens(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $user->createToken('old phone');
        $other->createToken('mobile-app');
        $token = $user->createToken('mobile-app')->plainTextToken;

        $this->withToken($token)->deleteJson('/api/profile')->assertOk();

        $this->assertModelMissing($user);
        $this->assertSame(0, $user->tokens()->count());
        $this->assertSame(1, $other->tokens()->count());
    }

    public function test_many_tries_to_log_in_are_stopped(): void
    {
        $values = ['email' => User::factory()->create()->email, 'password' => 'wrong'];
        foreach (range(1, 10) as $try) {
            $this->postJson('/api/login', $values)->assertUnprocessable();
        }

        $this->postJson('/api/login', $values)->assertTooManyRequests();
        $this->postJson('/api/register')->assertTooManyRequests();
        $this->travel(61)->seconds();
        $this->postJson('/api/login', [...$values, 'password' => 'password'])->assertOk();
    }

    public function test_habits_send_the_time_of_a_check_off(): void
    {
        $this->freezeSecond();
        $this->actingAs(User::factory()->create());
        $id = $this->postJson('/api/habits', ['name' => 'Read', 'emoji' => 'book'])->assertCreated()->json('data.id');
        $time = now()->toISOString();

        $this->postJson("/api/habits/$id/complete")->assertOk()->assertJsonPath('completion.created_at', $time);
        $this->getJson('/api/habits')->assertJsonPath('data.0.completions.0.created_at', $time);
    }
}
