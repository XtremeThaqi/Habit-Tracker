<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class PasswordTest extends TestCase
{
    private User $user;

    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['password' => 'old password']);
        $this->token = $this->user->createToken('mobile-app')->plainTextToken;
    }

    // the test keeps the last user, so it has to forget it before the next request
    private function requestAs(string $token, string $method, string $url, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token)->json($method, $url, $data);
    }

    private function change(string $old, string $new, ?string $token = null): TestResponse
    {
        $values = ['old_password' => $old, 'password' => $new];

        return $this->requestAs($token ?? $this->token, 'PUT', '/api/profile/password', $values);
    }

    private function assertPassword(string $password): void
    {
        $this->assertTrue(Hash::check($password, $this->user->fresh()->password));
    }

    public function test_only_the_new_password_works_after_a_change(): void
    {
        $this->change('old password', 'new password')->assertOk();

        $login = ['email' => $this->user->email, 'password' => 'old password'];
        $this->postJson('/api/login', $login)->assertUnprocessable();
        $this->postJson('/api/login', [...$login, 'password' => 'new password'])->assertOk();
    }

    public function test_all_other_logins_are_gone_and_this_one_stays(): void
    {
        $phone = $this->user->createToken('mobile-app')->plainTextToken;
        $this->user->createToken('mobile-app');
        $other = User::factory()->create()->createToken('mobile-app')->plainTextToken;

        $this->change('old password', 'new password')->assertOk();

        $this->requestAs($phone, 'GET', '/api/profile')->assertUnauthorized();
        $this->requestAs($this->token, 'GET', '/api/profile')->assertOk();
        $this->requestAs($other, 'GET', '/api/profile')->assertOk();
        $this->assertSame(1, $this->user->tokens()->count());
    }

    public function test_a_wrong_password_changes_nothing(): void
    {
        $phone = $this->user->createToken('mobile-app')->plainTextToken;

        $this->change('wrong password', 'new password')->assertUnprocessable()->assertJsonPath('message', 'The old password is wrong.');
        $this->change('wrong password', 'short')->assertUnprocessable()->assertJsonPath('message', 'The old password is wrong.');
        $this->change('old password', '1234567')->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->change('old password', 'old password')->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->requestAs($this->token, 'PUT', '/api/profile/password')->assertUnprocessable();

        $this->assertPassword('old password');
        $this->requestAs($phone, 'GET', '/api/profile')->assertOk();
    }

    public function test_spaces_belong_to_the_password(): void
    {
        $this->change('old password', ' new password ')->assertOk();
        $this->change('new password', 'other password')->assertUnprocessable();
        $this->change(' new password ', 'other password')->assertOk();
    }

    public function test_it_needs_a_login(): void
    {
        $values = ['old_password' => 'old password', 'password' => 'new password'];

        $this->putJson('/api/profile/password', $values)->assertUnauthorized();
        $this->change('old password', 'new password', 'wrong token')->assertUnauthorized();
        $this->assertPassword('old password');
    }

    public function test_a_demo_can_not_change_its_password(): void
    {
        $demo = $this->postJson('/api/demo')->assertCreated()->assertJsonPath('user.is_demo', true)->json('token');

        $this->change('old password', 'new password', $demo)->assertForbidden();
        $this->requestAs($this->token, 'GET', '/api/profile')->assertJsonPath('data.is_demo', false);
    }

    public function test_only_ten_tries_in_15_minutes_for_each_user(): void
    {
        foreach (range(1, 10) as $try) {
            $this->change('wrong password', 'new password')->assertUnprocessable();
        }

        $this->change('old password', 'new password')->assertTooManyRequests();
        $this->assertPassword('old password');

        $other = User::factory()->create()->createToken('mobile-app')->plainTextToken;
        $this->change('wrong password', 'new password', $other)->assertUnprocessable();

        $this->travel(14)->minutes();
        $this->change('old password', 'new password')->assertTooManyRequests();
        $this->travel(2)->minutes();
        $this->change('old password', 'new password')->assertOk();
    }
}
