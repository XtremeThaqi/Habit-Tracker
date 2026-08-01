<?php

use App\Http\Controllers\Api\AchievementController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HabitCompletionController;
use App\Http\Controllers\Api\HabitController;
use Illuminate\Support\Facades\Route;

Route::post("/register", [AuthController::class, "register"]); // this is for registering a new user
Route::post("/login", [AuthController::class, "login"]); // this is for logging in the user

Route::middleware("auth:sanctum")->group(function (): void { // this is for protecting the routes that require authentication
    Route::post("/logout", [AuthController::class, "logout"]); // this is for logging out the user
    Route::get("/profile", [AuthController::class, "profile"]); // this is for getting user profile
    Route::delete("/profile", [AuthController::class, "destroy"]); // this is for deleting user profile
    Route::post("/profile/avatar", [AuthController::class, "updateAvatar"]); // this is for updating user avatar
    Route::delete("/habits/delete-all", [HabitController::class, "destroyAll"]); // this is for deleting all habits
    Route::apiResource("habits", HabitController::class); // this is for creating, reading, updating, and deleting habits
    Route::post("/habits/{habit}/complete", [HabitCompletionController::class, "store"]); // this is for marking a habit as completed
    Route::delete("/habits/{habit}/reset", [HabitController::class, "reset"]); // this is for resetting a habit's completion status
    Route::get("/habits/{habit}/completions", [HabitCompletionController::class, "index"]); // this is for getting all completions of a habit
    Route::get("/achievements", [AchievementController::class, "index"]); // this is for getting all achievements
});