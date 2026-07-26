<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        "name",
        "email",
        "password",
        "avatar",
    ];

    protected $hidden = [
        "password",
        "remember_token",
    ];

    protected function casts(): array
    {
        return [
            "email_verified_at" =>
            "datetime",
            "password" => "hashed",
        ];
    }

    public function habits(): HasMany
    {
        return $this->hasMany(
            Habit::class
        );
    }

    public function achievements(): HasMany
    {
        return $this->hasMany(
            UserAchievement::class
        );
    }

    public function totalCompletions(): int
    {
        return $this->habits()
            ->sum(
                "total_completions"
            );
    }
}
