<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// the profile picture of a user. The files on the free server don't stay, so it is in the database
class Avatar extends Model
{
    public $timestamps = false;

    protected $fillable = [
        "name",
        "type",
        "data",
    ];
}
