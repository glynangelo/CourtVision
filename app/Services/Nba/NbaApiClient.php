<?php

namespace App\Services\Nba;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

class NbaApiClient
{
    public function __construct(private readonly NbaQuotaGuard $quota) {}

    /**
     * @param  array<string, scalar|null>  $query
     */
    public function get(string $path, array $query = []): NbaApiResult
    {
        $key = config('services.nba.key');

        if (! is_string($key) || trim($key) === '') {
            return NbaApiResult::failure(
                'not_configured',
                'The NBA data provider is not configured. Add NBA_API_KEY on the server.',
            );
        }

        if (! $this->quota->reserve()) {
            return NbaApiResult::failure(
                'budget_exhausted',
                'The internal NBA request budget for today has been reached. Cached data remains available.',
            );
        }

        $baseUrl = config('services.nba.url', 'https://v2.nba.api-sports.io');
        $timeout = max(1, (int) config('services.nba.timeout', 10));

        try {
            $response = Http::baseUrl(is_string($baseUrl) ? $baseUrl : 'https://v2.nba.api-sports.io')
                ->withHeaders(['x-apisports-key' => $key])
                ->acceptJson()
                ->timeout($timeout)
                ->get($path, $query);
        } catch (ConnectionException $exception) {
            return NbaApiResult::failure(
                'provider_error',
                'Could not reach the NBA data provider. '.$exception->getMessage(),
            );
        }

        $httpStatus = $response->status();

        if (in_array($httpStatus, [401, 403], true)) {
            return NbaApiResult::failure(
                'unauthorized',
                'The NBA data provider rejected the API credentials.',
                $httpStatus,
            );
        }

        if ($httpStatus === 429) {
            return NbaApiResult::failure(
                'rate_limited',
                'The NBA data provider rate limit was reached. Try again later.',
                $httpStatus,
            );
        }

        if ($httpStatus >= 500) {
            return NbaApiResult::failure(
                'provider_error',
                'The NBA data provider returned a server error.',
                $httpStatus,
            );
        }

        if (! $response->successful()) {
            return NbaApiResult::failure(
                'provider_error',
                'The NBA data provider returned an unexpected response.',
                $httpStatus,
            );
        }

        $payload = $response->json();

        if (! is_array($payload)) {
            return NbaApiResult::failure(
                'invalid_response',
                'The NBA data provider returned an unreadable response.',
                $httpStatus,
            );
        }

        $errors = $payload['errors'] ?? [];

        if (is_array($errors) && $errors !== []) {
            return $this->classifyProviderErrors($errors, $httpStatus);
        }

        $data = $payload['response'] ?? null;

        if (! is_array($data)) {
            return NbaApiResult::failure(
                'invalid_response',
                'The NBA data provider response did not include a data list.',
                $httpStatus,
            );
        }

        /** @var array<int, mixed> $data */
        return NbaApiResult::success($data, $httpStatus);
    }

    /**
     * @param  array<mixed>  $errors
     */
    private function classifyProviderErrors(array $errors, int $httpStatus): NbaApiResult
    {
        $encoded = strtolower((string) json_encode($errors));
        $message = $this->errorMessage($errors);

        if (str_contains($encoded, 'token') || str_contains($encoded, 'key') || str_contains($encoded, 'unauthorized')) {
            return NbaApiResult::failure('unauthorized', $message, $httpStatus);
        }

        if (str_contains($encoded, 'rate') || str_contains($encoded, 'request') || str_contains($encoded, 'limit')) {
            return NbaApiResult::failure('rate_limited', $message, $httpStatus);
        }

        if (str_contains($encoded, 'plan') || str_contains($encoded, 'subscription') || str_contains($encoded, 'date') || str_contains($encoded, 'season')) {
            return NbaApiResult::failure('unsupported', $message, $httpStatus);
        }

        return NbaApiResult::failure('provider_error', $message, $httpStatus);
    }

    /**
     * @param  array<mixed>  $errors
     */
    private function errorMessage(array $errors): string
    {
        $messages = [];

        array_walk_recursive($errors, function (mixed $value) use (&$messages): void {
            if (is_string($value) && trim($value) !== '') {
                $messages[] = trim($value);
            }
        });

        return $messages === []
            ? 'The NBA data provider returned an error.'
            : implode(' ', array_unique($messages));
    }
}
