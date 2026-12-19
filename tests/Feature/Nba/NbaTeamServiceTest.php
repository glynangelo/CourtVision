<?php

namespace Tests\Feature\Nba;

use App\Services\Nba\NbaTeamService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class NbaTeamServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.nba.key' => 'test-key',
            'services.nba.url' => 'https://nba.test',
            'services.nba.daily_budget' => 85,
            'services.nba.per_minute_limit' => 10,
        ]);

        Cache::flush();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function teamPayload(): array
    {
        return [
            [
                'id' => 2,
                'name' => 'Los Angeles Lakers',
                'nickname' => 'Lakers',
                'code' => 'LAL',
                'city' => 'Los Angeles',
                'logo' => 'https://example.test/lal.png',
                'allStar' => false,
                'nbaFranchise' => true,
                'leagues' => ['standard' => ['conference' => 'West', 'division' => 'Pacific']],
            ],
            [
                'id' => 1,
                'name' => 'Boston Celtics',
                'nickname' => 'Celtics',
                'code' => 'BOS',
                'city' => 'Boston',
                'logo' => 'https://example.test/bos.png',
                'allStar' => false,
                'nbaFranchise' => true,
                'leagues' => ['standard' => ['conference' => 'East', 'division' => 'Atlantic']],
            ],
            [
                'id' => 99,
                'name' => 'Harlem Globetrotters',
                'code' => 'HAR',
                'nbaFranchise' => false,
            ],
        ];
    }

    public function test_it_filters_to_nba_franchises_and_sorts_by_name(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response(['errors' => [], 'response' => $this->teamPayload()]),
        ]);

        $result = app(NbaTeamService::class)->all();

        $this->assertSame('live', $result->source);
        $this->assertSame('ok', $result->status);
        $this->assertCount(2, $result->data);
        $this->assertSame('Boston Celtics', $result->data[0]['name']);
        $this->assertSame('East', $result->data[0]['conference']);
        $this->assertSame('Los Angeles Lakers', $result->data[1]['name']);
        $this->assertSame('Pacific', $result->data[1]['division']);
    }

    public function test_second_call_is_served_from_cache_without_another_http_request(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response(['errors' => [], 'response' => $this->teamPayload()]),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->all();
        $cached = $service->all();

        $this->assertSame('live', $live->source);
        $this->assertSame('cache', $cached->source);
        $this->assertCount(2, $cached->data);
        Http::assertSentCount(1);
    }

    public function test_failed_refresh_returns_stale_cached_data(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->teamPayload()])
                ->push([], 503),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->all();
        $stale = $service->all(refresh: true);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertTrue($stale->stale);
        $this->assertSame('stale', $stale->status);
        $this->assertCount(2, $stale->data);
        $this->assertNotNull($stale->message);
        Http::assertSentCount(2);
    }

    public function test_failed_first_request_returns_unavailable(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response([], 500),
        ]);

        $result = app(NbaTeamService::class)->all();

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('provider_error', $result->status);
        $this->assertSame([], $result->data);
    }

    public function test_failed_refresh_after_primary_ttl_expiry_still_returns_last_successful_data(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/teams*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->teamPayload()])
                ->push([], 503),
        ]);

        $service = app(NbaTeamService::class);

        $service->all();
        $this->travel(25)->hours();
        $stale = $service->all();

        $this->assertSame('stale', $stale->source);
        $this->assertTrue($stale->stale);
        $this->assertCount(2, $stale->data);
        Http::assertSentCount(2);
    }

    public function test_empty_provider_response_keeps_last_successful_teams(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->teamPayload()])
                ->push(['errors' => [], 'response' => []]),
        ]);

        $service = app(NbaTeamService::class);

        $service->all();
        $result = $service->all(refresh: true);

        $this->assertSame('stale', $result->source);
        $this->assertCount(2, $result->data);
    }
}
