<?php

namespace App\Http\Controllers\Nba;

use App\Services\Nba\NbaGameService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GameController extends NbaController
{
    public function __invoke(Request $request, NbaGameService $games): Response
    {
        $filters = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
            'refresh' => ['nullable', 'boolean'],
        ]);

        $date = is_string($filters['date'] ?? null) ? $filters['date'] : now()->toDateString();
        $result = $games->forDate($date, $request->boolean('refresh'));

        return Inertia::render('nba/games', [
            'games' => $result->data,
            'date' => $date,
            'meta' => $this->meta($result),
        ]);
    }
}
