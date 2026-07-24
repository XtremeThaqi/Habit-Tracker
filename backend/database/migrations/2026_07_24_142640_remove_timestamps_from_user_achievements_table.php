<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $columns = collect(['created_at', 'updated_at'])
            ->filter(fn (string $column) => Schema::hasColumn('user_achievements', $column))
            ->all();

        if ($columns === []) {
            return;
        }

        Schema::table('user_achievements', function (Blueprint $table) use ($columns) {
            $table->dropColumn($columns);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user_achievements', function (Blueprint $table) {
            $table->timestamps();
        });
    }
};
