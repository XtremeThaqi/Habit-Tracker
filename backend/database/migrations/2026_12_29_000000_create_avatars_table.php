<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('avatars', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('name', 40)->unique();
            $table->string('type', 20);
            $table->rawColumn('data', 'mediumblob'); // binary() has only space for 64 KB
        });

        // copies the pictures that are still files. The files stay where they are
        $disk = Storage::disk('public');
        foreach (DB::table('users')->whereNotNull('avatar')->get() as $user) {
            $name = null;
            if ($disk->exists($user->avatar)) {
                $name = pathinfo($user->avatar, PATHINFO_FILENAME);
                DB::table('avatars')->insert([
                    'user_id' => $user->id,
                    'name' => $name,
                    'type' => $disk->mimeType($user->avatar),
                    'data' => $disk->get($user->avatar),
                ]);
            }
            DB::table('users')->where('id', $user->id)->update(['avatar' => $name]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('avatars');
    }
};
