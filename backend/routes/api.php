<?php

use App\Http\Controllers\Api\AchievementController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HabitCompletionController;
use App\Http\Controllers\Api\HabitController;
use Illuminate\Support\Facades\Route;

Route::middleware("throttle:login")->group(function (): void {
    Route::post("/register", [AuthController::class, "register"]);
    Route::post("/login", [AuthController::class, "login"]);
});

Route::post("/demo", [AuthController::class, "demo"])->middleware("throttle:demo");

Route::get("/avatars/{name}", [AuthController::class, "showAvatar"]);

Route::middleware("auth:sanctum")->group(function (): void {
    Route::post("/logout", [AuthController::class, "logout"]);
    Route::get("/profile", [AuthController::class, "profile"]);
    Route::delete("/profile", [AuthController::class, "destroy"]);
    Route::post("/profile/avatar", [AuthController::class, "updateAvatar"]);
    Route::delete("/habits/delete-all", [HabitController::class, "destroyAll"]);
    Route::apiResource("habits", HabitController::class)->except("show");
    Route::post("/habits/{habit}/complete", [HabitCompletionController::class, "store"]);
    Route::delete("/habits/{habit}/reset", [HabitController::class, "reset"]);
    Route::get("/achievements", [AchievementController::class, "index"]);
});
