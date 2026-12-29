<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // 10 tries in a minute, so nobody can guess a password
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        // a demo needs no password, but it writes a lot
        RateLimiter::for('demo', fn (Request $request) => Limit::perMinute(5)->by($request->ip()));

        // it is called once in a minute
        RateLimiter::for('reminders', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        // everything else. Also very fast taps are far below it
        RateLimiter::for('api', fn (Request $request) => Limit::perMinute(600)->by($request->user()?->id ?? $request->ip()));
    }
}
