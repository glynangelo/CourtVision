<?php

namespace Tests\Feature\Nba;

use App\Services\Nba\NbaApiClient;
use App\Services\Nba\NbaQuotaGuard;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class NbaApiClientTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.nba.key' => 'test-key',
            'services.nba.url' => 'https://nba.test',
            'services.nba.timeout' => 5,
            'services.nba.daily_budget' => 85,
            'services.nba.per_minute_limit' => 10,
        ]);

        Cache::flush();
    }

    public function test_missing_key_returns_not_configured_without_http(): void
    {
        config(['services.nba.key' => null]);

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertFalse($result->ok);
        $this->assertSame('not_configured', $result->status);
        Http::assertNothingSent();
    }

    public function test_successful_request_sends_server_side_key_header(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response([
                'errors' => [],
                'response' => [['id' => 1, 'name' => 'Boston Celtics']],
            ]),
        ]);

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertTrue($result->ok);
        $this->assertSame('ok', $result->status);
        $this->assertCount(1, $result->data);

        Http::assertSent(fn (Request $request): bool => $request->url() === 'https://nba.test/teams'
            && $request->hasHeader('x-apisports-key', 'test-key'));
    }

    public function test_empty_response_is_reported_as_empty(): void
    {
        Http::fake([
            'https://nba.test/games*' => Http::response(['errors' => [], 'response' => []]),
        ]);

        $result = app(NbaApiClient::class)->get('/games', ['date' => '2026-12-19']);

        $this->assertTrue($result->ok);
        $this->assertSame('empty', $result->status);
        $this->assertSame([], $result->data);
    }

    public function test_unauthorized_status_is_classified(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response([], 401),
        ]);

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertFalse($result->ok);
        $this->assertSame('unauthorized', $result->status);
        $this->assertSame(401, $result->httpStatus);
    }

    public function test_rate_limit_status_is_classified(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response([], 429),
        ]);

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertFalse($result->ok);
        $this->assertSame('rate_limited', $result->status);
        $this->assertSame(429, $result->httpStatus);
    }

    public function test_server_error_is_classified_as_provider_error(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response([], 503),
        ]);

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertFalse($result->ok);
        $this->assertSame('provider_error', $result->status);
        $this->assertSame(503, $result->httpStatus);
    }

    public function test_invalid_json_is_classified_as_invalid_response(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response('not-json', 200),
        ]);

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertFalse($result->ok);
        $this->assertSame('invalid_response', $result->status);
    }

    public function test_missing_response_list_is_classified_as_invalid_response(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response(['errors' => []]),
        ]);

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertFalse($result->ok);
        $this->assertSame('invalid_response', $result->status);
    }

    public function test_provider_plan_error_is_classified_as_unsupported(): void
    {
        Http::fake([
            'https://nba.test/games*' => Http::response([
                'errors' => ['plan' => 'This date is not available on your plan.'],
                'response' => [],
            ]),
        ]);

        $result = app(NbaApiClient::class)->get('/games', ['date' => '2022-03-09']);

        $this->assertFalse($result->ok);
        $this->assertSame('unsupported', $result->status);
        $this->assertStringContainsString('not available on your plan', (string) $result->message);
    }

    public function test_connection_failure_is_classified_as_provider_error(): void
    {
        Http::fake(function (): never {
            throw new ConnectionException('Connection timed out.');
        });

        $result = app(NbaApiClient::class)->get('/teams');

        $this->assertFalse($result->ok);
        $this->assertSame('provider_error', $result->status);
        $this->assertStringContainsString('Connection timed out', (string) $result->message);
    }

    public function test_daily_budget_guard_blocks_requests_and_tracks_usage(): void
    {
        config(['services.nba.daily_budget' => 1]);

        Http::fake([
            'https://nba.test/teams*' => Http::response(['errors' => [], 'response' => [['id' => 1]]]),
        ]);

        $client = app(NbaApiClient::class);

        $first = $client->get('/teams');
        $second = $client->get('/teams');

        $this->assertTrue($first->ok);
        $this->assertFalse($second->ok);
        $this->assertSame('budget_exhausted', $second->status);
        Http::assertSentCount(1);

        $snapshot = app(NbaQuotaGuard::class)->snapshot();

        $this->assertSame(1, $snapshot['used']);
        $this->assertSame(1, $snapshot['budget']);
        $this->assertSame(0, $snapshot['remaining']);
    }

    public function test_per_minute_guard_blocks_requests(): void
    {
        config(['services.nba.per_minute_limit' => 1]);

        Http::fake([
            'https://nba.test/teams*' => Http::response(['errors' => [], 'response' => [['id' => 1]]]),
        ]);

        $client = app(NbaApiClient::class);

        $this->assertTrue($client->get('/teams')->ok);
        $this->assertSame('budget_exhausted', $client->get('/teams')->status);
        Http::assertSentCount(1);
    }
}
