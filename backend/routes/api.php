<?php

use App\Http\Controllers\Api\AchievementController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HabitCompletionController;
use App\Http\Controllers\Api\HabitController;
use Illuminate\Support\Facades\Route;

Route::post("/register", [AuthController::class, "register"]);
Route::post("/login", [AuthController::class, "login"]);

Route::middleware("auth:sanctum")->group(function (): void {
    Route::post("/logout", [AuthController::class, "logout"]);
    Route::get("/profile", [AuthController::class, "profile"]);
    Route::delete("/habits/delete-all", [HabitController::class, "destroyAll"]);
    Route::apiResource("habits", HabitController::class);
    Route::post("/habits/{habit}/complete", [HabitCompletionController::class, "store"]);
    Route::delete("/habits/{habit}/reset", [HabitController::class, "reset"]);
    Route::get("/habits/{habit}/completions", [HabitCompletionController::class, "index"]);
    Route::get("/achievements", [AchievementController::class, "index"]);
    Route::post("/profile/avatar", [AuthController::class, "updateAvatar"]);
});
