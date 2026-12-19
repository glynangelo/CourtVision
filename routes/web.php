<?php

use App\Http\Controllers\AnalysisController;
use App\Http\Controllers\Nba\GameController;
use App\Http\Controllers\Nba\PlayerController;
use App\Http\Controllers\Nba\TeamController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'nba/intro')->name('home');
Route::get('/teams', TeamController::class)->name('teams');
Route::get('/players', PlayerController::class)->name('players');
Route::get('/games', GameController::class)->name('games');
Route::inertia('/conclusion', 'nba/conclusion')->name('conclusion');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::get('analyses', [AnalysisController::class, 'index'])->name('analyses');
    Route::get('analyses/create', [AnalysisController::class, 'create'])->name('analyses.create');
    Route::post('analyses', [AnalysisController::class, 'store'])->name('analyses.store');
    Route::get('analyses/{analysis}', [AnalysisController::class, 'show'])->whereNumber('analysis')->name('analyses.show');
    Route::get('analyses/{analysis}/edit', [AnalysisController::class, 'edit'])->whereNumber('analysis')->name('analyses.edit');
    Route::patch('analyses/{analysis}', [AnalysisController::class, 'update'])->whereNumber('analysis')->name('analyses.update');
    Route::delete('analyses/{analysis}', [AnalysisController::class, 'destroy'])->whereNumber('analysis')->name('analyses.destroy');
});

require __DIR__.'/settings.php';
