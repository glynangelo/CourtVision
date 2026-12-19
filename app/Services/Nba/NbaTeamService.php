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
}
