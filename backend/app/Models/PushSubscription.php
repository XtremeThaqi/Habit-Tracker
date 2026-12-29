<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// a browser that gets reminders
class PushSubscription extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'token_id',
        'endpoint',
        'endpoint_hash',
        'public_key',
        'auth_token',
        'timezone',
        'daily_time',
        'checked_at',
    ];

    protected $casts = [
        'checked_at' => 'datetime', // until then everything was sent
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
