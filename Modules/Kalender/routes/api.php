<?php

use Illuminate\Support\Facades\Route;
use Modules\Kalender\Http\Controllers\Api\KalenderController;

Route::middleware('auth:sanctum')->prefix('kalender')->group(function () {
    Route::get('/', [KalenderController::class, 'index']);
    Route::post('/', [KalenderController::class, 'store']);
    Route::put('/{id}', [KalenderController::class, 'update']);
    Route::delete('/{id}', [KalenderController::class, 'destroy']);
});
