<?php

use Illuminate\Support\Facades\Route;
use Modules\Kolaborasi\Http\Controllers\Api\KolaborasiController;

Route::middleware('auth:sanctum')->prefix('kolaborasi')->group(function () {
    Route::get('/', [KolaborasiController::class, 'index']);
    Route::post('/rooms', [KolaborasiController::class, 'createRoom']);
    Route::post('/rooms/join', [KolaborasiController::class, 'joinRoom']);
    Route::post('/rooms/{id}/members', [KolaborasiController::class, 'addMember']);
    Route::delete('/rooms/{id}/members/{userId}', [KolaborasiController::class, 'removeMember']);
    Route::post('/messages', [KolaborasiController::class, 'sendMessage']);
});
