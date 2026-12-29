<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\UpdateAvatarRequest;
use App\Http\Requests\UpdatePasswordRequest;
use App\Http\Resources\UserResource;
use App\Models\Avatar;
use App\Models\User;
use App\Services\DemoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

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
            "mobile-app"
        )->plainTextToken;


        return response()->json([
            "user" => new UserResource($user),
            "token" => $token,
        ]);
    }


    // a new user with habits, so everybody can try the app without an account
    public function demo(DemoService $demoService): JsonResponse
    {
        $demoService->deleteOld();
        $user = $demoService->create();
        $token = $user->createToken("demo", ["*"], $user->demo_until)->plainTextToken;

        return response()->json([
            "user" => new UserResource($user),
            "token" => $token,
        ], 201);
    }


    public function logout(
        Request $request
    ): JsonResponse {

        $user = $request->user();

        if ($user->isDemo()) {
            $user->deleteWithTokens();
        } else {
            $user->currentAccessToken()?->delete();
        }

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

    // logs out all other phones and browsers, this one stays
    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        $user = $request->user();

        DB::transaction(function () use ($user, $request) {
            $user->update(["password" => $request->validated("password")]);
            $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();
        });

        return response()->json([
            "message" => "Password changed successfully.",
        ]);
    }

    public function updateAvatar(
        UpdateAvatarRequest $request
    ): UserResource {
        $user = $request->user();
        $file = $request->file("avatar");
        $name = Str::random(40); // new for every picture, so nobody sees the old one

        DB::transaction(function () use ($user, $file, $name) {
            $user->update(["avatar" => $name]);
            $user->picture()->updateOrCreate([], [
                "name" => $name,
                "type" => $file->getMimeType(),
                "data" => $file->getContent(),
            ]);
        });

        return new UserResource($user);
    }

    // everybody can open it who knows the name, because a picture can't send a token
    public function showAvatar(string $name): Response
    {
        $avatar = Avatar::query()->where("name", $name)->firstOrFail();

        return response($avatar->data, 200, [
            "Content-Type" => $avatar->type,
            "Cache-Control" => "private, max-age=31536000, immutable",
            "X-Content-Type-Options" => "nosniff",
            "Content-Security-Policy" => "default-src 'none'; sandbox",
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $request->user()->deleteWithTokens();

        return response()->json([
            "message" => "Account deleted successfully."
        ]);
    }
}
