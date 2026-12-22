<?php

use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

// Public, frontend-only site: no sign-in, no database.
Route::controller(PageController::class)->group(function () {
    Route::get('/', 'home')->name('home');
    Route::get('/hubs', 'hubs')->name('hubs');
});
