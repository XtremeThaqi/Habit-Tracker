<?php

namespace Tests\Feature;

use App\Models\Habit;
use App\Models\PushSubscription;
use App\Models\User;
use App\Services\PushSender;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Minishlink\WebPush\VAPID;
use Tests\TestCase;

class ReminderTest extends TestCase
{
    private const APPLE = 'https://web.push.apple.com/one';

    private const GOOGLE = 'https://fcm.googleapis.com/fcm/send/two';

    // a real key of a browser, the package needs a point on the curve
    private const PUBLIC_KEY = 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4';

    private object $sender;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo(Carbon::parse('2026-12-28 19:59:30', 'Europe/Belgrade')); // a Monday
        config(['services.cron.key' => 'test-key']);

        // remembers what it gets, and answers with the status of the address
        $this->sender = new class extends PushSender
        {
            public array $sent = [];

            public array $status = [];

            public function __construct() {}

            public function send(array $messages): array
            {
                return array_map(function (array $message) {
                    $endpoint = $message['subscription']->endpoint;
                    $this->sent[] = [$endpoint, $message['title']];

                    return array_key_exists($endpoint, $this->status) ? $this->status[$endpoint] : 201;
                }, $messages);
            }
        };
        $this->app->instance(PushSender::class, $this->sender);
    }

    // the test keeps the last user, so it has to forget it before the next request
    private function requestAs(string $token, string $method, string $url, array $data = []): TestResponse
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token)->json($method, $url, $data);
    }

    private function subscribe(string $token, array $values = []): TestResponse
    {
        return $this->requestAs($token, 'PUT', '/api/push-subscription', [
            'endpoint' => self::APPLE,
            'keys' => ['p256dh' => self::PUBLIC_KEY, 'auth' => 'BTBZMqHH6r4Tts7J_aSIgg'],
            'timezone' => 'Europe/Belgrade',
            'daily_time' => null,
            ...$values,
        ]);
    }

    private function newUser(array $subscription = []): array
    {
        $user = User::factory()->create();
        $token = $user->createToken('mobile-app')->plainTextToken;
        $this->subscribe($token, $subscription)->assertNoContent();

        return [$user, $token];
    }

    private function newHabit(User $user, array $values = []): Habit
    {
        return $user->habits()->create(['name' => 'Read', 'reminder_time' => '20:00', ...$values]);
    }

    private function sendAt(string $time): TestResponse
    {
        $this->travelTo(Carbon::parse($time, 'Europe/Belgrade'));

        return $this->postJson('/api/reminders/send', [], ['X-Cron-Key' => 'test-key'])->assertOk();
    }

    private function titles(): array
    {
        return array_column($this->sender->sent, 1);
    }

    public function test_a_habit_is_sent_when_it_is_due_and_never_twice(): void
    {
        [$user] = $this->newUser();
        $this->newHabit($user);
        $this->newHabit($user, ['name' => 'Walk', 'reminder_time' => null]);

        $this->sendAt('2026-12-28 19:59:59')->assertExactJson(['sent' => 0]);
        $this->sendAt('2026-12-28 20:00:00')->assertExactJson(['sent' => 1]);
        $this->sendAt('2026-12-28 20:00:00');
        $this->sendAt('2026-12-28 20:00:40');
        $this->sendAt('2026-12-28 20:01:00');
        $this->assertSame([[self::APPLE, 'Read']], $this->sender->sent);

        $this->sendAt('2026-12-29 20:00:05');
        $this->assertCount(2, $this->sender->sent);
    }

    public function test_a_late_call_sends_it_only_in_the_first_15_minutes(): void
    {
        [$user] = $this->newUser();
        $this->newHabit($user);
        $this->newHabit($user, ['name' => 'Walk', 'reminder_time' => '20:01']);

        $this->sendAt('2026-12-28 20:15:30');
        $this->assertSame(['Walk'], $this->titles());
    }

    public function test_just_after_midnight_it_still_counts_for_the_day_before(): void
    {
        [$user] = $this->newUser();
        $days = [['from' => '2026-12-01', 'days' => [1]]]; // only on Mondays
        $this->newHabit($user, ['reminder_time' => '23:59'])->forceFill(['schedule' => $days])->save();

        $this->sendAt('2026-12-28 23:58:00');
        $this->sendAt('2026-12-29 00:01:00');
        $this->sendAt('2026-12-29 23:59:00');
        $this->assertSame(['Read'], $this->titles());
    }

    public function test_a_habit_that_is_done_or_not_planned_today_is_not_sent(): void
    {
        [$user] = $this->newUser(['daily_time' => '20:00']);
        $this->newHabit($user)->completions()->create(['date' => '2026-12-28', 'completed' => true]);
        $this->newHabit($user, ['name' => 'Gym'])
            ->forceFill(['schedule' => [['from' => '2026-12-01', 'days' => [2, 3]]]])->save();

        $this->sendAt('2026-12-28 20:00:00'); // the daily one doesn't come too, because nothing is open
        $this->assertSame([], $this->sender->sent);
    }

    public function test_a_started_count_is_still_open(): void
    {
        [$user] = $this->newUser(['daily_time' => '20:00']);
        $this->newHabit($user, ['type' => 'metric', 'target' => 10, 'unit' => 'pages'])
            ->completions()->create(['date' => '2026-12-28', 'completed' => false, 'progress' => 4]);

        $this->sendAt('2026-12-28 20:00:00')->assertExactJson(['sent' => 2]);
        $this->assertSame(['Read, 4 of 10 pages', '1 habit left today'], $this->titles());
    }

    public function test_the_title_has_the_progress_only_for_a_started_count(): void
    {
        [$user] = $this->newUser();
        $count = ['type' => 'metric', 'target' => 10000, 'unit' => 'steps'];
        $day = ['date' => '2026-12-28', 'completed' => false];

        $this->newHabit($user, ['name' => 'Walk', ...$count])->completions()->create([...$day, 'progress' => 6200]);
        $this->newHabit($user, ['name' => 'Water', ...$count, 'target' => 8, 'unit' => null])->completions()->create([...$day, 'progress' => 6]);
        $this->newHabit($user, ['name' => 'Run', ...$count]);
        $this->newHabit($user, ['name' => 'Swim', ...$count])->completions()->create([...$day, 'progress' => 0]);
        $this->newHabit($user, ['name' => 'Bike', ...$count])->completions()->create([...$day, 'date' => '2026-12-27', 'progress' => 500]);
        $this->newHabit($user, ['name' => 'Read']);
        $this->newHabit($user, ['name' => 'Yoga', 'type' => 'timer', 'target' => 25])->completions()->create([...$day, 'elapsed_seconds' => 600]);

        $this->sendAt('2026-12-28 20:00:00');
        $this->assertEqualsCanonicalizing(
            ['Walk, 6,200 of 10,000 steps', 'Water, 6 of 8', 'Run', 'Swim', 'Bike', 'Read', 'Yoga'],
            $this->titles()
        );
    }

    public function test_the_daily_one_counts_the_open_habits(): void
    {
        [$user] = $this->newUser(['daily_time' => '20:00']);
        foreach (['Gym', 'Walk', 'Read'] as $name) {
            $this->newHabit($user, ['name' => $name, 'reminder_time' => null]);
        }
        $this->newHabit($user, ['reminder_time' => null])->completions()->create(['date' => '2026-12-28', 'completed' => true]);
        $this->newHabit($user, ['reminder_time' => null])
            ->forceFill(['schedule' => [['from' => '2026-12-01', 'days' => [2]]]])->save(); // only on Tuesdays

        $this->sendAt('2026-12-28 20:00:00');
        $this->assertSame(['3 habits left today'], $this->titles());
    }

    public function test_the_time_is_the_time_of_the_browser(): void
    {
        [$user, $token] = $this->newUser();
        $this->subscribe($user->createToken('mobile-app')->plainTextToken, [
            'endpoint' => self::GOOGLE, 'timezone' => 'America/New_York', 'daily_time' => '18:30',
        ])->assertNoContent();
        // in New York it is still Monday
        $this->newHabit($user, ['type' => 'metric', 'target' => 10, 'unit' => 'pages'])->completions()->createMany([
            ['date' => '2026-12-28', 'completed' => false, 'progress' => 4],
            ['date' => '2026-12-29', 'completed' => true, 'progress' => 10],
        ]);

        $this->sendAt('2026-12-28 20:00:00');
        $this->assertSame([self::APPLE], array_column($this->sender->sent, 0));

        $this->sendAt('2026-12-29 00:30:00'); // 18:30 in New York
        $this->sendAt('2026-12-29 02:00:00'); // 20:00 in New York
        $this->assertSame([self::APPLE, self::GOOGLE, self::GOOGLE], array_column($this->sender->sent, 0));
        $this->assertSame(['Read, 4 of 10 pages', '1 habit left today', 'Read, 4 of 10 pages'], $this->titles());
    }

    public function test_only_the_right_key_can_send(): void
    {
        [$user] = $this->newUser(['daily_time' => '20:00']);
        $this->newHabit($user);
        $this->travelTo(Carbon::parse('2026-12-28 20:00', 'Europe/Belgrade'));

        $this->postJson('/api/reminders/send')->assertForbidden();
        $this->postJson('/api/reminders/send', [], ['X-Cron-Key' => 'wrong'])->assertForbidden();
        foreach ([null, ''] as $empty) {
            config(['services.cron.key' => $empty]);
            $this->postJson('/api/reminders/send')->assertForbidden();
            $this->postJson('/api/reminders/send', [], ['X-Cron-Key' => ''])->assertForbidden();
        }
        $this->assertSame([], $this->sender->sent);
    }

    public function test_the_address_for_sending_has_a_limit(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/reminders/send')->assertForbidden();
        }
        $this->postJson('/api/reminders/send')->assertTooManyRequests();
    }

    public function test_log_out_and_delete_account_delete_the_browser(): void
    {
        [$user, $token] = $this->newUser();
        $other = $user->createToken('mobile-app')->plainTextToken;
        $this->subscribe($other, ['endpoint' => self::GOOGLE])->assertNoContent();

        $this->requestAs($token, 'POST', '/api/logout')->assertOk();
        $this->assertSame([self::GOOGLE], PushSubscription::pluck('endpoint')->all());

        $this->requestAs($other, 'DELETE', '/api/profile')->assertOk();
        $this->assertDatabaseCount('push_subscriptions', 0);
    }

    public function test_a_demo_gets_reminders_until_it_is_over(): void
    {
        $token = $this->postJson('/api/demo')->json('token');
        $this->subscribe($token, ['daily_time' => '20:00'])->assertNoContent();

        $this->sendAt('2026-12-28 20:00:00')->assertExactJson(['sent' => 1]);
        $this->sendAt('2026-12-29 20:00:00')->assertExactJson(['sent' => 0]);

        $this->artisan('demos:delete');
        $this->assertDatabaseCount('push_subscriptions', 0);
    }

    public function test_a_dead_browser_is_deleted_and_the_others_still_get_theirs(): void
    {
        $endpoints = ['https://web.push.apple.com/gone', 'https://web.push.apple.com/error', 'https://web.push.apple.com/silent', self::GOOGLE];
        foreach ($endpoints as $endpoint) {
            [$user] = $this->newUser(['endpoint' => $endpoint, 'daily_time' => '20:00']);
            $this->newHabit($user, ['reminder_time' => null]);
        }
        $this->sender->status = [$endpoints[0] => 410, $endpoints[1] => 500, $endpoints[2] => null];

        $this->sendAt('2026-12-28 20:00:00')->assertExactJson(['sent' => 1]);
        $this->assertCount(4, $this->sender->sent);
        $this->assertSame(array_slice($endpoints, 1), PushSubscription::orderBy('id')->pluck('endpoint')->all());
    }

    public function test_the_same_browser_has_one_row_and_moves_to_the_new_account(): void
    {
        [$first, $token] = $this->newUser(['daily_time' => '20:00']);
        $this->subscribe($token, ['daily_time' => '21:15', 'timezone' => 'Europe/London'])->assertNoContent();
        $this->assertDatabaseCount('push_subscriptions', 1);
        $this->assertDatabaseHas('push_subscriptions', ['daily_time' => '21:15', 'timezone' => 'Europe/London']);

        // the browser got a new address
        $this->subscribe($token, ['endpoint' => self::GOOGLE])->assertNoContent();
        $this->assertSame([self::GOOGLE], PushSubscription::pluck('endpoint')->all());

        [$second] = $this->newUser(['endpoint' => self::GOOGLE]);
        $this->assertSame([$second->id], PushSubscription::pluck('user_id')->all());
        $this->assertSame($second->tokens()->first()->id, PushSubscription::first()->token_id);
    }

    public function test_a_user_has_at_most_ten_browsers(): void
    {
        $user = User::factory()->create();
        for ($i = 1; $i <= 10; $i++) {
            $token = $user->createToken('mobile-app')->plainTextToken;
            $this->subscribe($token, ['endpoint' => self::APPLE.$i])->assertNoContent();
        }

        $this->subscribe($user->createToken('mobile-app')->plainTextToken)->assertUnprocessable();
        $this->subscribe($token, ['endpoint' => self::APPLE.'10', 'daily_time' => '20:00'])->assertNoContent();
        $this->assertDatabaseCount('push_subscriptions', 10);
    }

    public function test_only_real_push_services_and_right_values_are_saved(): void
    {
        $token = User::factory()->create()->createToken('mobile-app')->plainTextToken;

        $wrong = [
            'http://web.push.apple.com/one', 'https://example.com/one', 'https://localhost/one', 'https://127.0.0.1/one',
            'https://web.push.apple.com.example.com/one', 'https://evilpush.apple.com/one', 'https://web.push.apple.com@example.com/one',
            'https://web.push.apple.com:8080/one', 'https://fcm.googleapis.com\\@example.com/one', 'https://web.push.apple.com',
            'https://storage.googleapis.com/one', ['https://web.push.apple.com/one'], null,
        ];
        foreach ($wrong as $endpoint) {
            $this->subscribe($token, ['endpoint' => $endpoint])->assertJsonValidationErrors('endpoint');
        }
        $this->subscribe($token, ['keys' => ['p256dh' => 'short', 'auth' => 'x']])->assertJsonValidationErrors(['keys.p256dh', 'keys.auth']);
        $this->subscribe($token, ['timezone' => 'Mars/One'])->assertJsonValidationErrors('timezone');
        $this->subscribe($token, ['daily_time' => '25:00'])->assertJsonValidationErrors('daily_time');
        $this->subscribe('wrong')->assertUnauthorized();
        $this->assertDatabaseCount('push_subscriptions', 0);

        foreach (['https://wns2-par02p.notify.windows.com/w/?token=a%2b', 'https://updates.push.services.mozilla.com/wpush/v2/a', self::GOOGLE] as $endpoint) {
            $this->subscribe($token, ['endpoint' => $endpoint])->assertNoContent();
        }
    }

    public function test_the_real_sender_encrypts_and_one_bad_key_does_not_stop_the_others(): void
    {
        if (! @openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC])) {
            $this->markTestSkipped('This PHP has no openssl.cnf, so it can\'t make keys.');
        }
        config(['services.vapid' => [...VAPID::createVapidKeys(), 'subject' => 'mailto:test@example.com']]);
        Http::fake(['web.push.apple.com/*' => Http::response('', 201), '*' => Http::response('', 410)]);
        $browser = fn (string $endpoint, string $key) => new PushSubscription([
            'endpoint' => $endpoint, 'public_key' => $key, 'auth_token' => 'BTBZMqHH6r4Tts7J_aSIgg',
        ]);

        $status = (new PushSender)->send([
            ['subscription' => $browser(self::APPLE, 'B'.str_repeat('x', 86)), 'title' => 'Read'],
            ['subscription' => $browser(self::GOOGLE, self::PUBLIC_KEY), 'title' => 'Read'],
            ['subscription' => $browser(self::APPLE, self::PUBLIC_KEY), 'title' => 'Read'],
        ]);

        ksort($status);
        $this->assertSame([1 => 410, 2 => 201], $status);
        Http::assertSentCount(2);
        Http::assertSent(fn ($request) => $request->hasHeader('Content-Encoding', 'aes128gcm')
            && $request->hasHeader('TTL', '900')
            && str_starts_with($request->header('Authorization')[0], 'vapid t=')
            && ! str_contains($request->body(), 'Read'));
    }
}
