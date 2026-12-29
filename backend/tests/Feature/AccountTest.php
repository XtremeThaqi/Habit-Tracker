<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AccountTest extends TestCase
{
    // the smallest real picture of each type
    private const PICTURES = [
        'png' => 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'webp' => 'UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA',
    ];

    private function picture(string $type = 'png', string $end = ''): UploadedFile
    {
        return UploadedFile::fake()->createWithContent("me.$type", base64_decode(self::PICTURES[$type]).$end);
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

    public function test_tries_to_log_in_count_for_each_person(): void
    {
        $values = ['email' => User::factory()->create()->email, 'password' => 'password'];
        foreach (range(1, 11) as $try) {
            $this->postJson('/api/login', [...$values, 'password' => 'wrong']);
        }

        $this->postJson('/api/login', $values)->assertTooManyRequests();
        $this->withHeader('X-Forwarded-For', '203.0.113.9')->postJson('/api/login', $values)->assertTooManyRequests();
        $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.9'])->postJson('/api/login', $values)->assertOk();
    }

    public function test_one_account_has_a_limit_for_tries_from_many_addresses(): void
    {
        User::factory()->create(['email' => 'me@example.com']);
        $login = fn (int $ip, mixed $email, string $password = 'wrong') => $this
            ->withServerVariables(['REMOTE_ADDR' => "203.0.113.$ip"])
            ->postJson('/api/login', ['email' => $email, 'password' => $password]);

        foreach (range(1, 50) as $ip) {
            $login($ip, $ip % 2 ? 'me@example.com' : 'ME@Example.com')->assertUnprocessable();
        }

        $login(51, 'me@example.com', 'password')->assertTooManyRequests();
        $login(52, 'other@example.com')->assertUnprocessable();
        $login(53, ['me@example.com'])->assertUnprocessable();
        $this->travel(61)->minutes();
        $login(51, 'me@example.com', 'password')->assertOk();
    }

    public function test_a_login_ends_after_one_year(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('mobile-app')->plainTextToken;

        $this->travel(364)->days();
        $new = $user->createToken('mobile-app')->accessToken;
        $this->withToken($token)->getJson('/api/profile')->assertOk();

        $this->travel(2)->days();
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/profile')->assertUnauthorized();

        $this->travel(1)->days();
        $this->artisan('sanctum:prune-expired')->assertSuccessful(); // like when the server starts
        $this->assertSame([$new->id], $user->tokens()->pluck('id')->all());
    }

    public function test_only_the_own_website_can_use_the_api(): void
    {
        foreach (['https://habit-erblin.vercel.app', 'http://localhost:8081'] as $website) {
            $this->withHeader('Origin', $website)->postJson('/api/login')
                ->assertUnprocessable()
                ->assertHeader('Access-Control-Allow-Origin', $website)
                ->assertHeaderMissing('Access-Control-Allow-Credentials');
        }

        $ask = ['Access-Control-Request-Method' => 'PUT', 'Access-Control-Request-Headers' => 'authorization'];
        $this->options('/api/habits/1', [], ['Origin' => $website, ...$ask])
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', $website)
            ->assertHeader('Access-Control-Allow-Headers', 'authorization');

        foreach (['https://example.com', 'https://habit-erblin.vercel.app.example.com', 'http://localhost:3000'] as $wrong) {
            $this->withHeader('Origin', $wrong)->postJson('/api/login')->assertHeaderMissing('Access-Control-Allow-Origin');
            $this->options('/api/habits/1', [], ['Origin' => $wrong, ...$ask])->assertHeaderMissing('Access-Control-Allow-Origin');
        }
    }

    public function test_the_app_on_the_phone_sends_no_origin_and_still_works(): void
    {
        $user = User::factory()->create();

        $token = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk()->json('token');
        $this->withToken($token)->getJson('/api/profile')->assertOk();
    }

    public function test_fast_taps_are_fine_but_there_is_a_limit(): void
    {
        $this->actingAs(User::factory()->create());

        $this->getJson('/api/profile')->assertOk()->assertHeader('X-RateLimit-Limit', 600);
    }

    public function test_a_picture_is_saved_and_has_a_new_address_every_time(): void
    {
        $this->actingAs($user = User::factory()->create());
        $all = implode('', array_map('chr', range(0, 255))); // every byte must come back

        $first = $this->postJson('/api/profile/avatar', ['avatar' => $this->picture('png', $all)])->assertOk()->json('data.avatar');
        $this->getJson('/api/profile')->assertJsonPath('data.avatar', $first);
        $response = $this->get($first)->assertOk()->assertHeader('Content-Type', 'image/png');
        $this->assertSame(base64_decode(self::PICTURES['png']).$all, $response->getContent());

        $second = $this->postJson('/api/profile/avatar', ['avatar' => $this->picture('webp')])->assertOk()->json('data.avatar');
        $this->assertNotSame($first, $second);
        $this->get($first)->assertNotFound();
        $this->get($second)->assertOk()->assertHeader('Content-Type', 'image/webp');

        $this->deleteJson('/api/profile')->assertOk();
        $this->get($second)->assertNotFound();
        $this->assertSame(0, DB::table('avatars')->where('user_id', $user->id)->count());
    }

    public function test_only_real_small_pictures_are_saved(): void
    {
        $this->actingAs(User::factory()->create());
        $files = [
            UploadedFile::fake()->createWithContent('me.jpg', '<?php echo 1;'),
            UploadedFile::fake()->createWithContent('me.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
            UploadedFile::fake()->createWithContent('me.gif', base64_decode('R0lGODlhAQABAAAAACw=')),
            UploadedFile::fake()->createWithContent('me.jpg', "\xFF\xD8\xFF\xE0\x00\x10JFIF"), // only the start of a picture
            $this->picture('png', str_repeat('a', 500 * 1024)),
        ];

        foreach ($files as $file) {
            $this->postJson('/api/profile/avatar', ['avatar' => $file])->assertUnprocessable();
        }
        $this->assertDatabaseCount('avatars', 0);
    }

    public function test_addresses_are_https_behind_the_proxy(): void
    {
        $this->actingAs(User::factory()->create());
        $this->withHeader('X-Forwarded-Proto', 'https');

        $url = $this->postJson('/api/profile/avatar', ['avatar' => $this->picture()])->json('data.avatar');
        $this->assertStringStartsWith('https://', $url);
    }

    public function test_errors_show_no_code(): void
    {
        config(['app.debug' => false]);
        Route::get('/api/broken', fn () => DB::table('missing')->get());

        $this->getJson('/api/broken')->assertServerError()->assertExactJson(['message' => 'Server Error']);
        $this->actingAs(User::factory()->create());
        $this->patchJson('/api/habits/0')->assertNotFound()->assertExactJson(['message' => 'Not found.']);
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
