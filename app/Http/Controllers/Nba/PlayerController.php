<?php

namespace App\Http\Controllers\Nba;

use App\Services\Nba\NbaDataResult;
use App\Services\Nba\NbaPlayerService;
use App\Services\Nba\NbaSeason;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class PlayerController extends NbaController
{
    public function __invoke(Request $request, NbaPlayerService $players): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:60'],
            'id' => ['nullable', 'integer', 'min:1'],
            'season' => ['nullable', 'integer', 'min:'.NbaSeason::FIRST, 'max:'.NbaSeason::current()],
            'page' => ['nullable', 'integer', 'min:1'],
            'refresh' => ['nullable', 'boolean'],
            'stats_refresh' => ['nullable', 'boolean'],
        ]);

        $playerId = isset($filters['id']) ? (int) $filters['id'] : null;
        $query = is_string($filters['q'] ?? null) ? trim($filters['q']) : '';
        $season = isset($filters['season']) ? (int) $filters['season'] : NbaSeason::current();
        $refresh = $request->boolean('refresh');
        $statsRefresh = $request->boolean('stats_refresh');
        $statsResult = null;

        if ($playerId !== null) {
            $result = $players->find($playerId, $refresh);
            $statsResult = $players->seasonStats($playerId, $season, $statsRefresh);
        } elseif ($query !== '') {
            $result = $players->search($query, $refresh);
        } else {
            $result = new NbaDataResult(
                source: 'none',
                status: 'idle',
                message: 'Search by player name or look up a player ID to load verified profile data.',
            );
        }

        $statsMeta = $this->meta($statsResult ?? new NbaDataResult(
            source: 'none',
            status: 'idle',
            message: 'Look up a player by ID or choose a player profile to load season statistics.',
        ));

        $page = max(1, (int) ($filters['page'] ?? 1));
        $perPage = 9;

        $paginator = new LengthAwarePaginator(
            array_slice($result->data, ($page - 1) * $perPage, $perPage),
            count($result->data),
            $perPage,
            $page,
            ['path' => route('players'), 'query' => $request->query()],
        );

        return Inertia::render('nba/players', [
            'players' => $paginator,
            'filters' => [
                'q' => $query,
                'id' => $playerId,
                'season' => $season,
                'refresh' => $refresh,
            ],
            'seasons' => NbaSeason::options(),
            'playerStats' => $statsResult?->data[0] ?? null,
            'statsMeta' => $statsMeta,
            'meta' => $this->meta($result),
            'hasQuery' => $playerId !== null || $query !== '',
        ]);
    }
}
