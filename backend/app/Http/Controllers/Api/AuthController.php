<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Http\Requests\UpdateAvatarRequest;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    public function register(
        RegisterRequest $request
    ): JsonResponse {
        $user = User::query()
            ->create(
                $request->validated()
            );

        $token = $user->createToken(
            "mobile-app"
        )->plainTextToken;

        return response()->json([
            "user" => new UserResource($user),
            "token" => $token,
        ], 201);
    }


    public function login(
        LoginRequest $request
    ): JsonResponse {

        $credentials = $request->validated();

        $user = User::query()
            ->where(
                "email",
                $credentials["email"]
            )
            ->first();

        if (
            !$user ||
            !Hash::check(
                $credentials["password"],
                $user->password
            )
        ) {

            return response()->json([
                "message" =>
                "The provided credentials are incorrect.",
            ], 422);
        }


        $token = $user->createToken(
            $credentials["device_name"]
                ?? "mobile-app"
        )->plainTextToken;


        return response()->json([
            "user" => new UserResource($user),
            "token" => $token,
        ]);
    }


    public function logout(
        Request $request
    ): JsonResponse {

        $request->user()
            ->currentAccessToken()
            ?->delete();

        return response()->json([
            "message" => "Logged out successfully.",
        ]);
    }


    public function profile(
        Request $request
    ): UserResource {

        return new UserResource(
            $request->user()
        );
    }

    public function updateAvatar(
        UpdateAvatarRequest $request
    ): UserResource {
        $user = $request->user();
        if ($user->avatar) {
            Storage::disk("public")
                ->delete(
                    $user->avatar
                );
        }

        $path =
            $request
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

    public function destroy(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->avatar) {
            Storage::disk("public")->delete($user->avatar);
        }
        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            "message" => "Account deleted successfully."
        ]);
    }
}
