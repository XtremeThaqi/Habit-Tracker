<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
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
            "demo_until" => "datetime", // only a demo has this, it is over then
        ];
    }

    public function isDemo(): bool
    {
        return $this->demo_until !== null;
    }

    // the habits, the awards and the picture go with it
    public function deleteWithTokens(): void
    {
        $this->tokens()->delete();
        $this->delete();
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

    // "avatar" is only the name of the picture, this is the picture
    public function picture(): HasOne
    {
        return $this->hasOne(
            Avatar::class
        );
    }
}
