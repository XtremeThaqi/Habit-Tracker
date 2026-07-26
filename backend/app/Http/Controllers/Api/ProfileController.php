<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateAvatarRequest;
use App\Http\Resources\UserResource;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function updateAvatar(
        UpdateAvatarRequest $request
    ): UserResource {

        $user = $request->user();

        if ($user->avatar) {
            Storage::disk("public")
                ->delete($user->avatar);
        }

        $path = $request
            ->file("avatar")
            ->store(
                "avatars",
                "public"
            );

        $user->update([
            "avatar" => $path,
        ]);

        return new UserResource(
            $user->refresh()
        );
    }
}
