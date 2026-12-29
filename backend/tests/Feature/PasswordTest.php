<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class PasswordTest extends TestCase
{
    private User $user;

    private string $token;

    private bool $serviceWorks = true;

    protected function setUp(): void
    {
        parent::setUp();

        // the answer has only the end of each hash. "leaked password 1" is in the list
        Http::fake(function (Request $request, array $options) {
            $this->assertSame(3, $options['timeout']);
            $end = substr(strtoupper(sha1('leaked password 1')), 5);

            return $this->serviceWorks ? Http::response("$end:12\r\n") : throw new ConnectionException('No answer');
        });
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

    private function register(string $password, string $email = 'new@example.com'): TestResponse
    {
        $values = ['name' => 'Me', 'email' => $email, 'password' => $password, 'password_confirmation' => $password];

        return $this->withServerVariables(['REMOTE_ADDR' => fake()->unique()->ipv4()])->postJson('/api/register', $values);
    }

    private function assertPassword(string $password): void
    {
        $this->assertTrue(Hash::check($password, $this->user->fresh()->password));
    }

    public function test_only_the_new_password_works_after_a_change(): void
    {
        $this->change('old password', 'new password 1')->assertOk();

        $login = ['email' => $this->user->email, 'password' => 'old password'];
        $this->postJson('/api/login', $login)->assertUnprocessable();
        $this->postJson('/api/login', [...$login, 'password' => 'new password 1'])->assertOk();
    }

    public function test_all_other_logins_are_gone_and_this_one_stays(): void
    {
        $phone = $this->user->createToken('mobile-app')->plainTextToken;
        $this->user->createToken('mobile-app');
        $other = User::factory()->create()->createToken('mobile-app')->plainTextToken;

        $this->change('old password', 'new password 1')->assertOk();

        $this->requestAs($phone, 'GET', '/api/profile')->assertUnauthorized();
        $this->requestAs($this->token, 'GET', '/api/profile')->assertOk();
        $this->requestAs($other, 'GET', '/api/profile')->assertOk();
        $this->assertSame(1, $this->user->tokens()->count());
    }

    public function test_a_wrong_password_changes_nothing(): void
    {
        $phone = $this->user->createToken('mobile-app')->plainTextToken;

        $this->change('wrong password', 'new password 1')->assertUnprocessable()->assertJsonPath('message', 'The old password is wrong.');
        $this->change('wrong password', 'short')->assertUnprocessable()->assertJsonPath('message', 'The old password is wrong.');
        $this->change('old password', 'old password')->assertUnprocessable()
            ->assertJsonPath('message', 'The new password is the same as the old one.');
        $this->requestAs($this->token, 'PUT', '/api/profile/password')->assertUnprocessable();

        $this->assertPassword('old password');
        $this->requestAs($phone, 'GET', '/api/profile')->assertOk();
    }

    public function test_spaces_belong_to_the_password(): void
    {
        $this->change('old password', ' new password 1 ')->assertOk();
        $this->change('new password 1', 'other password 1')->assertUnprocessable();
        $this->change(' new password 1 ', 'other password 1')->assertOk();
    }

    public function test_it_needs_a_login(): void
    {
        $values = ['old_password' => 'old password', 'password' => 'new password 1'];

        $this->putJson('/api/profile/password', $values)->assertUnauthorized();
        $this->change('old password', 'new password 1', 'wrong token')->assertUnauthorized();
        $this->assertPassword('old password');
    }

    public function test_a_demo_can_not_change_its_password(): void
    {
        $demo = $this->postJson('/api/demo')->assertCreated()->assertJsonPath('user.is_demo', true)->json('token');

        $this->change('old password', 'new password 1', $demo)->assertForbidden();
        $this->requestAs($this->token, 'GET', '/api/profile')->assertJsonPath('data.is_demo', false);
    }

    public function test_only_ten_tries_in_15_minutes_for_each_user(): void
    {
        foreach (range(1, 10) as $try) {
            $this->change('wrong password', 'new password 1')->assertUnprocessable();
        }

        $this->change('old password', 'new password 1')->assertTooManyRequests();
        $this->assertPassword('old password');

        $other = User::factory()->create()->createToken('mobile-app')->plainTextToken;
        $this->change('wrong password', 'new password 1', $other)->assertUnprocessable();

        $this->travel(14)->minutes();
        $this->change('old password', 'new password 1')->assertTooManyRequests();
        $this->travel(2)->minutes();
        $this->change('old password', 'new password 1')->assertOk();
    }

    public function test_a_weak_password_is_refused_and_not_sent_to_the_leak_service(): void
    {
        $message = 'Use at least 8 characters, with a letter and a number.';

        foreach (['12345678', 'onlyletters', 'short1', 'a1', '!!!!!!!!', 'ëç12'] as $weak) {
            $this->register($weak)->assertUnprocessable()->assertJsonPath('message', $message);
            $this->change('old password', $weak)->assertUnprocessable()->assertJsonPath('message', $message);
        }

        Http::assertNothingSent();
        $this->assertDatabaseMissing('users', ['email' => 'new@example.com']);
        $this->assertPassword('old password');
    }

    public function test_good_passwords_are_accepted(): void
    {
        foreach (['ëçëçëç12', 'good password 1', 'пароль12'] as $i => $good) {
            $this->register($good, "good$i@example.com")->assertCreated();
        }

        $this->change('old password', 'ëçëçëç12')->assertOk();
        $this->change('ëçëçëç12', 'good password 1')->assertOk();
        $this->assertPassword('good password 1');
        Http::assertSentCount(5);
    }

    public function test_a_leaked_password_is_refused(): void
    {
        $message = 'This password is in a list of leaked passwords. Choose another one.';

        $this->register('leaked password 1')->assertUnprocessable()->assertJsonPath('message', $message);
        $this->change('old password', 'leaked password 1')->assertUnprocessable()->assertJsonPath('message', $message);

        $this->assertDatabaseMissing('users', ['email' => 'new@example.com']);
        $this->assertPassword('old password');
        // only the first 5 characters of the hash leave the server
        $start = substr(strtoupper(sha1('leaked password 1')), 0, 5);
        Http::assertSent(fn (Request $request) => $request->url() === "https://api.pwnedpasswords.com/range/$start");
    }

    public function test_the_leak_service_is_asked_only_when_everything_else_is_right(): void
    {
        $this->register('leaked password 1', $this->user->email)->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->change('wrong password', 'leaked password 1')->assertJsonPath('message', 'The old password is wrong.');

        Http::assertNothingSent();
    }

    public function test_a_password_is_accepted_when_the_leak_service_does_not_answer(): void
    {
        $this->serviceWorks = false;
        Exceptions::fake();

        $this->register('leaked password 1')->assertCreated();
        $this->change('old password', 'leaked password 1')->assertOk();
        $this->assertPassword('leaked password 1');
        // "leaked passw", because PHP cuts long values
        Exceptions::assertReported(fn (ConnectionException $e) => ! str_contains($e->getTraceAsString(), 'leaked passw'));
    }

    public function test_an_old_weak_password_can_still_log_in(): void
    {
        $user = User::factory()->create(['password' => '12345678']);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => '12345678'])->assertOk();
        Http::assertNothingSent();
    }
}
