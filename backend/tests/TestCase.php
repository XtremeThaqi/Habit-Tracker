<?php

namespace Tests;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    // the tests empty their database, so it must never be the real one
    protected function beforeRefreshingDatabase(): void
    {
        $database = config('database.connections.'.config('database.default').'.database');
        if (! in_array($database, [':memory:', 'habit_test'], true)) {
            $this->fail('These tests need sqlite in memory or the database habit_test.');
        }
    }
}
