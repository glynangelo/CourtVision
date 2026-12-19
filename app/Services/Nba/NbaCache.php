<?php

namespace App\Services\Nba;

use Illuminate\Support\Facades\Cache;

final class NbaCache
{
    /**
     * Keep a fallback copy longer than the fresh TTL so a failed refresh can
     * still serve the last successful response as stale data.
     */
    private const STALE_TTL = 2592000;

    /**
     * @return array{data: array<int, array<string, mixed>>, fetched_at: string}|null
     */
    public static function get(string $key): ?array
    {
        return self::read($key);
    }

    /**
     * @return array{data: array<int, array<string, mixed>>, fetched_at: string}|null
     */
    public static function getStale(string $key): ?array
    {
        return self::read(self::staleKey($key));
    }

    /**
     * @param  array<int, array<string, mixed>>  $data
     */
    public static function put(string $key, array $data, int $ttl): void
    {
        $payload = [
            'data' => $data,
            'fetched_at' => now()->toIso8601String(),
        ];

        Cache::put($key, $payload, $ttl);
        Cache::put(self::staleKey($key), $payload, max($ttl, self::STALE_TTL));
    }

    /**
     * @return array{data: array<int, array<string, mixed>>, fetched_at: string}|null
     */
    private static function read(string $key): ?array
    {
        $cached = Cache::get($key);

        if (! is_array($cached)) {
            return null;
        }

        $data = $cached['data'] ?? null;
        $fetchedAt = $cached['fetched_at'] ?? null;

        if (! is_array($data) || ! is_string($fetchedAt)) {
            return null;
        }

        /** @var array<int, array<string, mixed>> $data */
        return [
            'data' => $data,
            'fetched_at' => $fetchedAt,
        ];
    }

    private static function staleKey(string $key): string
    {
        return $key.':stale';
    }
}
