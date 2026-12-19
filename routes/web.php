<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'nba/intro')->name('home');
Route::inertia('/teams', 'nba/teams')->name('teams');
Route::inertia('/players', 'nba/players')->name('players');
Route::inertia('/games', 'nba/games')->name('games');
Route::inertia('/conclusion', 'nba/conclusion')->name('conclusion');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::inertia('analyses', 'analyses/index')->name('analyses');
});

require __DIR__.'/settings.php';
