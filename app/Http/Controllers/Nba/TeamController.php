<?php

namespace App\Http\Controllers\Nba;

use App\Services\Nba\NbaDataResult;
use App\Services\Nba\NbaSeason;
use App\Services\Nba\NbaTeamService;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends NbaController
{
    public function __invoke(Request $request, NbaTeamService $teams): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:60'],
            'conference' => ['nullable', 'string', 'max:30'],
            'division' => ['nullable', 'string', 'max:30'],
            'team' => ['nullable', 'integer', 'min:1'],
            'season' => ['nullable', 'integer', 'min:'.NbaSeason::FIRST, 'max:'.NbaSeason::current()],
            'page' => ['nullable', 'integer', 'min:1'],
            'refresh' => ['nullable', 'boolean'],
            'stats_refresh' => ['nullable', 'boolean'],
        ]);

        $refresh = $request->boolean('refresh');
        $result = $teams->all($refresh);
        $all = collect($result->data);

        $teamId = isset($filters['team']) ? (int) $filters['team'] : null;
        $season = isset($filters['season']) ? (int) $filters['season'] : NbaSeason::current();
        $statsResult = $teamId !== null
            ? $teams->seasonStats($teamId, $season, $request->boolean('stats_refresh'))
            : null;
        $statsMeta = $this->meta($statsResult ?? new NbaDataResult(
            source: 'none',
            status: 'idle',
            message: 'Choose a team and season to load team statistics.',
        ));

        $conferences = $all->pluck('conference')->filter()->unique()->sort()->values()->all();
        $divisions = $all->pluck('division')->filter()->unique()->sort()->values()->all();
        $teamOptions = $all
            ->map(fn (array $team): array => [
                'id' => (int) $team['id'],
                'name' => (string) $team['name'],
                'code' => is_string($team['code'] ?? null) ? $team['code'] : null,
            ])
            ->values()
            ->all();

        $query = is_string($filters['q'] ?? null) ? mb_strtolower(trim($filters['q'])) : '';
        $conference = is_string($filters['conference'] ?? null) ? $filters['conference'] : null;
        $division = is_string($filters['division'] ?? null) ? $filters['division'] : null;

        $filtered = $all
            ->when($query !== '', function ($collection) use ($query) {
                return $collection->filter(function (array $team) use ($query): bool {
                    $haystack = mb_strtolower(implode(' ', array_filter([
                        (string) ($team['name'] ?? ''),
                        (string) ($team['nickname'] ?? ''),
                        (string) ($team['city'] ?? ''),
                        (string) ($team['code'] ?? ''),
                    ])));

                    return str_contains($haystack, $query);
                });
            })
            ->when($conference !== null, fn ($collection) => $collection->where('conference', $conference))
            ->when($division !== null, fn ($collection) => $collection->where('division', $division))
            ->values();

        $page = max(1, (int) ($filters['page'] ?? 1));
        $perPage = 12;

        $paginator = new LengthAwarePaginator(
            $filtered->forPage($page, $perPage)->values()->all(),
            $filtered->count(),
            $perPage,
            $page,
            ['path' => route('teams'), 'query' => $request->query()],
        );

        return Inertia::render('nba/teams', [
            'teams' => $paginator,
            'filters' => [
                'q' => $query,
                'conference' => $conference,
                'division' => $division,
                'team' => $teamId,
                'season' => $season,
                'refresh' => $refresh,
            ],
            'seasons' => NbaSeason::options(),
            'teamOptions' => $teamOptions,
            'teamStats' => $statsResult?->data[0] ?? null,
            'statsMeta' => $statsMeta,
            'conferences' => $conferences,
            'divisions' => $divisions,
            'meta' => $this->meta($result),
        ]);
    }
}
