<?php

namespace App\Services\Nba;

class NbaPlayerService
{
    public function __construct(private readonly NbaApiClient $client) {}

    public function find(int $id, bool $refresh = false): NbaDataResult
    {
        return $this->fetch(['id' => $id], 'nba:player:'.$id, $refresh);
    }

    public function search(string $query, bool $refresh = false): NbaDataResult
    {
        $term = trim($query);

        if ($term === '') {
            return new NbaDataResult(
                source: 'none',
                status: 'idle',
                message: 'Enter a player name or player ID to search.',
            );
        }

        $cacheKey = 'nba:players:search:'.md5(mb_strtolower($term));
        $providerTerm = $this->providerSearchTerm($term);
        $filterTerm = $providerTerm === $term ? null : $term;

        return $this->fetch(['search' => $providerTerm], $cacheKey, $refresh, $filterTerm);
    }

    public function seasonStats(int $playerId, int $season, bool $refresh = false): NbaDataResult
    {
        $cacheKey = 'nba:players:statistics:'.$playerId.':season:'.$season.':v1';
        $cached = NbaCache::get($cacheKey);

        if (! $refresh && $cached !== null) {
            return new NbaDataResult(
                data: $cached['data'],
                source: 'cache',
                status: $cached['data'] === [] ? 'empty' : 'ok',
                message: $cached['data'] === [] ? 'No player statistics were returned for this season.' : null,
                fetchedAt: $cached['fetched_at'],
            );
        }

        $response = $this->client->get('/players/statistics', [
            'id' => $playerId,
            'season' => $season,
        ]);
        $fallback = $cached ?? NbaCache::getStale($cacheKey);

        if (! $response->ok) {
            if ($fallback !== null) {
                return new NbaDataResult(
                    data: $fallback['data'],
                    source: 'stale',
                    status: 'stale',
                    message: $response->message ?? 'The player statistics could not be refreshed. Showing the last successful lookup.',
                    fetchedAt: $fallback['fetched_at'],
                    stale: true,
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
                return new NbaDataResult(
                    data: $fallback['data'],
                    source: 'stale',
                    status: 'stale',
                    message: 'The provider returned no player statistics for this season. Showing the last successful lookup.',
                    fetchedAt: $fallback['fetched_at'],
                    stale: true,
                );
            }

            NbaCache::put($cacheKey, [], $this->statisticsTtl());

            return new NbaDataResult(
                source: 'live',
                status: 'empty',
                message: 'No player statistics were returned for this season.',
                fetchedAt: now()->toIso8601String(),
            );
        }

        $stats = NbaNormalizer::playerSeasonStats($response->data, $playerId, $season);

        if ($stats === null) {
            if ($fallback !== null) {
                return new NbaDataResult(
                    data: $fallback['data'],
                    source: 'stale',
                    status: 'stale',
                    message: 'The provider returned player statistics in an unexpected format. Showing the last successful lookup.',
                    fetchedAt: $fallback['fetched_at'],
                    stale: true,
                );
            }

            return new NbaDataResult(
                source: 'unavailable',
                status: 'invalid_response',
                message: 'The NBA data provider returned player statistics in an unexpected format.',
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
     * The provider's /players search only matches a single name token, so a
     * full name such as "LeBron James" has to be queried by one of its words
     * (normally the surname) and narrowed locally afterwards.
     */
    private function providerSearchTerm(string $term): string
    {
        $words = preg_split('/\s+/u', $term, -1, PREG_SPLIT_NO_EMPTY) ?: [];

        if ($words === []) {
            return $term;
        }

        for ($i = count($words) - 1; $i >= 0; $i--) {
            if (mb_strlen($words[$i]) >= 3) {
                return $words[$i];
            }
        }

        return $words[count($words) - 1];
    }

    /**
     * @param  array<int, array<string, mixed>>  $players
     * @return array<int, array<string, mixed>>
     */
    private function filterMatches(array $players, string $term): array
    {
        $words = preg_split('/\s+/u', mb_strtolower($term), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        if ($words === []) {
            return $players;
        }

        return array_values(array_filter($players, function (array $player) use ($words): bool {
            $name = mb_strtolower((string) ($player['name'] ?? ''));

            foreach ($words as $word) {
                if (! str_contains($name, $word)) {
                    return false;
                }
            }

            return true;
        }));
    }

    /**
     * @param  array<string, scalar|null>  $query
     */
    private function fetch(array $query, string $cacheKey, bool $refresh, ?string $filterTerm = null): NbaDataResult
    {
        $cached = NbaCache::get($cacheKey);

        if (! $refresh && $cached !== null) {
            return new NbaDataResult(
                data: $cached['data'],
                source: 'cache',
                status: 'ok',
                fetchedAt: $cached['fetched_at'],
            );
        }

        $response = $this->client->get('/players', $query);
        $fallback = $cached ?? NbaCache::getStale($cacheKey);

        if ($response->ok) {
            $players = $this->normalize($response->data);

            if ($filterTerm !== null) {
                $players = $this->filterMatches($players, $filterTerm);
            }

            if ($players !== []) {
                NbaCache::put($cacheKey, $players, $this->ttl());

                return new NbaDataResult(
                    data: $players,
                    source: 'live',
                    status: 'ok',
                    fetchedAt: now()->toIso8601String(),
                );
            }

            return new NbaDataResult(
                source: 'live',
                status: 'empty',
                message: 'No player matched this lookup.',
                fetchedAt: now()->toIso8601String(),
            );
        }

        if ($fallback !== null) {
            return new NbaDataResult(
                data: $fallback['data'],
                source: 'stale',
                status: 'stale',
                message: $response->message ?? 'The player data could not be refreshed. Showing the last successful lookup.',
                fetchedAt: $fallback['fetched_at'],
                stale: true,
            );
        }

        return new NbaDataResult(
            source: 'unavailable',
            status: $response->status,
            message: $response->message,
        );
    }

    /**
     * @param  array<int, mixed>  $items
     * @return array<int, array<string, mixed>>
     */
    private function normalize(array $items): array
    {
        $players = [];

        foreach ($items as $item) {
            $player = NbaNormalizer::player($item);

            if ($player !== null) {
                $players[] = $player;
            }
        }

        usort($players, fn (array $a, array $b): int => strcmp((string) $a['name'], (string) $b['name']));

        return $players;
    }

    private function ttl(): int
    {
        return max(60, (int) config('services.nba.cache_ttl.player', 86400));
    }

    private function statisticsTtl(): int
    {
        return max(60, (int) config('services.nba.cache_ttl.statistics', 86400));
    }
}
