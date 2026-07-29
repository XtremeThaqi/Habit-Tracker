<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('habit_completions', function (Blueprint $table) {
            if (! Schema::hasColumn('habit_completions', 'progress')) {
                $table->unsignedInteger('progress')->nullable()->after('completed');
            }

            if (! Schema::hasColumn('habit_completions', 'elapsed_seconds')) {
                $table->unsignedInteger('elapsed_seconds')->nullable()->after('progress');
            }
        });
    }

    public function down(): void
    {
        Schema::table('habit_completions', function (Blueprint $table) {
            if (Schema::hasColumn('habit_completions', 'elapsed_seconds')) {
                $table->dropColumn('elapsed_seconds');
            }

            if (Schema::hasColumn('habit_completions', 'progress')) {
                $table->dropColumn('progress');
            }
        });
    }
};
