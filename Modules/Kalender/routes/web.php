<?php

use Illuminate\Support\Facades\Route;
use Modules\Kalender\Http\Controllers\KalenderController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('kalenders', KalenderController::class)->names('kalender');
});
