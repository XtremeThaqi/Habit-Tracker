<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\Validation\UncompromisedVerifier;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\NotPwnedVerifier;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Laravel waits 30 seconds for the list of leaked passwords. Without an answer the password is accepted
        $this->app->extend(UncompromisedVerifier::class, fn ($verifier, $app) => new NotPwnedVerifier($app[Factory::class], 3));
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // 10 tries in a minute, so nobody can guess a password
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        // and 50 in an hour for one account, when they come from many addresses. The database finds an account also with
        // é for e, so the saved email counts
        RateLimiter::for('email', function (Request $request) {
            $email = $request->input('email');

            if (! is_string($email)) {
                return Limit::none(); // the login refuses it
            }

            return Limit::perHour(50)->by(Str::lower(User::query()->where('email', $email)->value('email') ?? $email));
        });

        // somebody who finds an open phone can't guess the old password
        RateLimiter::for('password', fn (Request $request) => Limit::perMinutes(15, 10)->by($request->user()->id));

        RateLimiter::for('avatar', fn (Request $request) => Limit::perHour(10)->by($request->user()->id));

        // a demo needs no password, but it writes a lot
        RateLimiter::for('demo', fn (Request $request) => Limit::perMinute(5)->by($request->ip()));

        // it is called once in a minute
        RateLimiter::for('reminders', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        // everything else. Also very fast taps are far below it
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(600)->by($request->user()?->id ?? $request->ip()));
    }
}
