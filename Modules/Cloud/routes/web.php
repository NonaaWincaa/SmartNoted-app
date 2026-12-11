<?php

use Illuminate\Support\Facades\Route;
use Modules\Cloud\Http\Controllers\CloudController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('clouds', CloudController::class)->names('cloud');
});
