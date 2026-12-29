<?php

use App\Http\Controllers\Api\AchievementController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HabitCompletionController;
use App\Http\Controllers\Api\HabitController;
use App\Http\Controllers\Api\ReminderController;
use Illuminate\Support\Facades\Route;

Route::middleware("throttle:login")->group(function (): void {
    Route::post("/register", [AuthController::class, "register"]);
    Route::post("/login", [AuthController::class, "login"])->middleware("throttle:email");
});

Route::post("/demo", [AuthController::class, "demo"])->middleware("throttle:demo");

Route::post("/reminders/send", [ReminderController::class, "send"])->middleware("throttle:reminders");

Route::get("/avatars/{name}", [AuthController::class, "showAvatar"]);

Route::middleware("auth:sanctum")->group(function (): void {
    Route::post("/logout", [AuthController::class, "logout"]);
    Route::get("/profile", [AuthController::class, "profile"]);
    Route::delete("/profile", [AuthController::class, "destroy"]);
    Route::put("/profile/password", [AuthController::class, "updatePassword"])->middleware("throttle:password");
    Route::post("/profile/avatar", [AuthController::class, "updateAvatar"])->middleware("throttle:avatar");
    Route::delete("/habits/delete-all", [HabitController::class, "destroyAll"]);
    Route::apiResource("habits", HabitController::class)->except("show");
    Route::post("/habits/{habit}/complete", [HabitCompletionController::class, "store"]);
    Route::delete("/habits/{habit}/reset", [HabitController::class, "reset"]);
    Route::put("/push-subscription", [ReminderController::class, "subscribe"]);
    Route::get("/achievements", [AchievementController::class, "index"]);
});
