<?php

use Illuminate\Support\Facades\Route;
use Modules\Kolaborasi\Http\Controllers\KolaborasiController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('kolaborasis', KolaborasiController::class)->names('kolaborasi');
});
