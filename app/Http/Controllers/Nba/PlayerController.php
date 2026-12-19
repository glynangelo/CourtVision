<?php

namespace App\Http\Controllers\Nba;

use App\Services\Nba\NbaDataResult;
use App\Services\Nba\NbaPlayerService;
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
            'page' => ['nullable', 'integer', 'min:1'],
            'refresh' => ['nullable', 'boolean'],
        ]);

        $playerId = isset($filters['id']) ? (int) $filters['id'] : null;
        $query = is_string($filters['q'] ?? null) ? trim($filters['q']) : '';
        $refresh = $request->boolean('refresh');

        if ($playerId !== null) {
            $result = $players->find($playerId, $refresh);
        } elseif ($query !== '') {
            $result = $players->search($query, $refresh);
        } else {
            $result = new NbaDataResult(
                source: 'none',
                status: 'idle',
                message: 'Search by player name or look up a player ID to load verified profile data.',
            );
        }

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
                'refresh' => $refresh,
            ],
            'meta' => $this->meta($result),
            'hasQuery' => $playerId !== null || $query !== '',
        ]);
    }
}
