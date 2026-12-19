<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AnnouncementController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public endpoints
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/home-summary', [DashboardController::class, 'homeSummary']);

// Protected endpoints (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return response()->json([
            'status' => 'success',
            'user' => $request->user(),
        ]);
    });
    Route::get('/dashboard-summary', [DashboardController::class, 'dashboardSummary']);

    // Notifikasi pengguna
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::post('/read-all', [NotificationController::class, 'markAllRead']);
        Route::post('/{id}/read', [NotificationController::class, 'markRead']);
    });

    // Endpoint khusus Admin
    Route::middleware(EnsureUserIsAdmin::class)->prefix('admin')->group(function () {
        Route::get('/overview', [AdminController::class, 'overview']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::put('/users/{id}/role', [AdminController::class, 'updateUserRole']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
        Route::get('/content/{module}', [AdminController::class, 'content']);
        Route::get('/logs', [AdminController::class, 'logs']);

        // Pesan / Pengumuman Admin
        Route::get('/announcements', [AnnouncementController::class, 'index'])->middleware('throttle:60,1');
        Route::post('/announcements', [AnnouncementController::class, 'store'])->middleware('throttle:20,1');
        Route::patch('/announcements/{id}/revoke', [AnnouncementController::class, 'revoke'])->middleware('throttle:20,1');
        Route::delete('/announcements/{id}', [AnnouncementController::class, 'revoke'])->middleware('throttle:20,1');
    });
});
