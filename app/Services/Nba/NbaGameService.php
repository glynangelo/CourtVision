<?php

namespace App\Services\Nba;

class NbaGameService
{
    public function __construct(private readonly NbaApiClient $client) {}

    public function forDate(string $date, bool $refresh = false): NbaDataResult
    {
        $cacheKey = 'nba:games:'.$date.':v1';
        $cached = NbaCache::get($cacheKey);

        if (! $refresh && $cached !== null) {
            return new NbaDataResult(
                data: $cached['data'],
                source: 'cache',
                status: $cached['data'] === [] ? 'empty' : 'ok',
                message: $cached['data'] === [] ? 'No games were returned for this date.' : null,
                fetchedAt: $cached['fetched_at'],
            );
        }

        $response = $this->client->get('/games', ['date' => $date]);
        $fallback = $cached ?? NbaCache::getStale($cacheKey);

        if ($response->ok) {
            $games = $this->normalize($response->data);

            NbaCache::put($cacheKey, $games, $this->ttl($date));

            return new NbaDataResult(
                data: $games,
                source: 'live',
                status: $games === [] ? 'empty' : 'ok',
                message: $games === [] ? 'No games were returned for this date.' : null,
                fetchedAt: now()->toIso8601String(),
            );
        }

        if ($fallback !== null) {
            return new NbaDataResult(
                data: $fallback['data'],
                source: 'stale',
                status: 'stale',
                message: $response->message ?? 'The game data could not be refreshed. Showing the last successful lookup for this date.',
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
        $games = [];

        foreach ($items as $item) {
            $game = NbaNormalizer::game($item);

            if ($game !== null) {
                $games[] = $game;
            }
        }

        return $games;
    }

    private function ttl(string $date): int
    {
        $isHistorical = $date < now()->toDateString();
        $configKey = $isHistorical
            ? 'services.nba.cache_ttl.games_historical'
            : 'services.nba.cache_ttl.games_current';

        return max(60, (int) config($configKey, $isHistorical ? 604800 : 300));
    }
}
