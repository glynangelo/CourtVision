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

        return $this->fetch(['search' => $term], $cacheKey, $refresh);
    }

    /**
     * @param  array<string, scalar|null>  $query
     */
    private function fetch(array $query, string $cacheKey, bool $refresh): NbaDataResult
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
}
