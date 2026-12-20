<?php

namespace App\Services\Nba;

class NbaTeamService
{
    private const CACHE_KEY = 'nba:teams:v1';

    public function __construct(private readonly NbaApiClient $client) {}

    public function all(bool $refresh = false): NbaDataResult
    {
        $cached = NbaCache::get(self::CACHE_KEY);

        if (! $refresh && $cached !== null) {
            return new NbaDataResult(
                data: $cached['data'],
                source: 'cache',
                status: 'ok',
                fetchedAt: $cached['fetched_at'],
            );
        }

        $response = $this->client->get('/teams');
        $fallback = $cached ?? NbaCache::getStale(self::CACHE_KEY);

        if ($response->ok) {
            $teams = $this->normalize($response->data);

            if ($teams !== []) {
                NbaCache::put(self::CACHE_KEY, $teams, $this->ttl());

                return new NbaDataResult(
                    data: $teams,
                    source: 'live',
                    status: 'ok',
                    fetchedAt: now()->toIso8601String(),
                );
            }

            if ($fallback !== null) {
                return $this->stale(
                    $fallback,
                    'The provider returned no NBA teams. Showing the last successful team list.',
                );
            }

            return new NbaDataResult(
                source: 'live',
                status: 'empty',
                message: 'The provider returned no NBA teams.',
                fetchedAt: now()->toIso8601String(),
            );
        }

        if ($fallback !== null) {
            return $this->stale(
                $fallback,
                $response->message ?? 'The team data could not be refreshed. Showing the last successful team list.',
            );
        }

        return new NbaDataResult(
            source: 'unavailable',
            status: $response->status,
            message: $response->message,
        );
    }

    public function seasonStats(int $teamId, int $season, bool $refresh = false): NbaDataResult
    {
        $cacheKey = 'nba:teams:statistics:'.$teamId.':season:'.$season.':v1';
        $cached = NbaCache::get($cacheKey);

        if (! $refresh && $cached !== null) {
            $cachedStats = $cached['data'][0] ?? null;

            return new NbaDataResult(
                data: $cached['data'],
                source: 'cache',
                status: $cached['data'] === [] ? 'empty' : 'ok',
                message: $cached['data'] === []
                    ? 'No team statistics were returned for this season.'
                    : (is_array($cachedStats)
                        && ($cachedStats['wins'] ?? null) === null
                        && ($cachedStats['losses'] ?? null) === null
                        ? 'Wins, losses, and win percentage were not available in the cached team statistics.'
                        : null),
                fetchedAt: $cached['fetched_at'],
            );
        }

        $response = $this->client->get('/teams/statistics', [
            'id' => $teamId,
            'season' => $season,
        ]);
        $fallback = $cached ?? NbaCache::getStale($cacheKey);

        if (! $response->ok) {
            if ($fallback !== null) {
                return $this->stale(
                    $fallback,
                    $response->message ?? 'The team statistics could not be refreshed. Showing the last successful lookup.',
                );
            }

            return new NbaDataResult(
                source: 'unavailable',
                status: $response->status,
                message: $response->message,
            );
        }

        if ($response->data === []) {
            if ($fallback !== null && $fallback['data'] !== []) {
                return $this->stale(
                    $fallback,
                    'The provider returned no team statistics for this season. Showing the last successful lookup.',
                );
            }

            NbaCache::put($cacheKey, [], $this->statisticsTtl());

            return new NbaDataResult(
                source: 'live',
                status: 'empty',
                message: 'No team statistics were returned for this team and season.',
                fetchedAt: now()->toIso8601String(),
            );
        }

        $stats = null;

        foreach ($response->data as $item) {
            $stats = NbaNormalizer::teamStatistics($item, $teamId, $season);

            if ($stats !== null) {
                break;
            }
        }

        if ($stats === null) {
            if ($fallback !== null) {
                return $this->stale(
                    $fallback,
                    'The provider returned team statistics in an unexpected format. Showing the last successful lookup.',
                );
            }

            return new NbaDataResult(
                source: 'unavailable',
                status: 'invalid_response',
                message: 'The NBA data provider returned team statistics in an unexpected format.',
            );
        }

        $standingsResponse = $this->client->get('/standings', [
            'league' => 'standard',
            'season' => $season,
            'team' => $teamId,
        ]);

        $standingsAvailable = false;

        if ($standingsResponse->ok) {
            $stats = NbaNormalizer::applyTeamStandings($stats, $standingsResponse->data, $teamId);
            $standingsAvailable = $stats['wins'] !== null || $stats['losses'] !== null;
        }

        if (! $standingsAvailable) {
            if ($fallback !== null && $fallback['data'] !== []) {
                return $this->stale(
                    $fallback,
                    'The standings data could not be refreshed. Showing the last successful team statistics lookup.',
                );
            }

            $note = $standingsResponse->ok
                ? 'Standings data was not returned for this team and season, so wins, losses, and win percentage are unavailable.'
                : 'Standings data could not be loaded, so wins, losses, and win percentage are unavailable.'
                    .($standingsResponse->message !== null ? ' '.$standingsResponse->message : '');

            $data = [$stats];
            NbaCache::put($cacheKey, $data, $this->statisticsTtl());

            return new NbaDataResult(
                data: $data,
                source: 'live',
                status: 'ok',
                message: $note,
                fetchedAt: now()->toIso8601String(),
            );
        }

        $data = [$stats];
        NbaCache::put($cacheKey, $data, $this->statisticsTtl());

        return new NbaDataResult(
            data: $data,
            source: 'live',
            status: 'ok',
            fetchedAt: now()->toIso8601String(),
        );
    }

    /**
     * @param  array<int, mixed>  $items
     * @return array<int, array<string, mixed>>
     */
    private function normalize(array $items): array
    {
        $teams = [];

        foreach ($items as $item) {
            $team = NbaNormalizer::team($item);

            if ($team !== null && $team['nba_franchise']) {
                $teams[] = $team;
            }
        }

        usort($teams, fn (array $a, array $b): int => strcmp((string) $a['name'], (string) $b['name']));

        return $teams;
    }

    /**
     * @param  array{data: array<int, array<string, mixed>>, fetched_at: string}  $cached
     */
    private function stale(array $cached, string $message): NbaDataResult
    {
        return new NbaDataResult(
            data: $cached['data'],
            source: 'stale',
            status: 'stale',
            message: $message,
            fetchedAt: $cached['fetched_at'],
            stale: true,
        );
    }

    private function ttl(): int
    {
        return max(60, (int) config('services.nba.cache_ttl.teams', 86400));
    }

    private function statisticsTtl(): int
    {
        return max(60, (int) config('services.nba.cache_ttl.statistics', 86400));
    }
}
