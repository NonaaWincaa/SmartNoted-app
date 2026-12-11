<?php

use Illuminate\Support\Facades\Route;
use Modules\Cloud\Http\Controllers\Api\CloudController;

Route::middleware('auth:sanctum')->prefix('cloud')->group(function () {
    Route::get('/', [CloudController::class, 'index']);
    Route::post('/', [CloudController::class, 'store']);
    Route::put('/{id}', [CloudController::class, 'update']);
    Route::delete('/reset', [CloudController::class, 'resetAll']);
    Route::delete('/{id}', [CloudController::class, 'destroy']);
});
