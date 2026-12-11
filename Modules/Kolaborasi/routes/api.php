<?php

use Illuminate\Support\Facades\Route;
use Modules\Kolaborasi\Http\Controllers\Api\KolaborasiController;

Route::middleware('auth:sanctum')->prefix('kolaborasi')->group(function () {
    Route::get('/', [KolaborasiController::class, 'index']);
    Route::post('/rooms', [KolaborasiController::class, 'createRoom']);
    Route::post('/rooms/join', [KolaborasiController::class, 'joinRoom']);
    Route::post('/messages', [KolaborasiController::class, 'sendMessage']);
});
