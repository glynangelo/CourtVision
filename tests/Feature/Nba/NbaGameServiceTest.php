<?php

namespace Tests\Feature\Nba;

use App\Services\Nba\NbaGameService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class NbaGameServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.nba.key' => 'test-key',
            'services.nba.url' => 'https://nba.test',
            'services.nba.daily_budget' => 85,
            'services.nba.per_minute_limit' => 10,
            'services.nba.cache_ttl.games_current' => 300,
            'services.nba.cache_ttl.games_historical' => 604800,
        ]);

        Cache::flush();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function gamePayload(): array
    {
        return [
            [
                'id' => 12345,
                'date' => '2026-12-19T00:00:00.000Z',
                'time' => '7:30 PM',
                'stage' => 'Regular Season',
                'status' => ['long' => 'Finished', 'short' => 'FT', 'timer' => null],
                'arena' => ['name' => 'TD Garden', 'city' => 'Boston'],
                'teams' => [
                    'visitors' => ['id' => 17, 'name' => 'New York Knicks', 'logo' => null],
                    'home' => ['id' => 1, 'name' => 'Boston Celtics', 'logo' => null],
                ],
                'scores' => [
                    'visitors' => ['points' => 108],
                    'home' => ['points' => 115],
                ],
            ],
        ];
    }

    public function test_current_date_games_are_normalized_and_cached_for_five_minutes(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/games*' => Http::response(['errors' => [], 'response' => $this->gamePayload()]),
        ]);

        $service = app(NbaGameService::class);

        $live = $service->forDate('2026-12-19');
        $cached = $service->forDate('2026-12-19');

        $this->assertSame('live', $live->source);
        $this->assertSame('ok', $live->status);
        $this->assertCount(1, $live->data);
        $this->assertSame('Boston Celtics', $live->data[0]['home_name']);
        $this->assertSame(115, $live->data[0]['home_points']);
        $this->assertSame(108, $live->data[0]['visitors_points']);
        $this->assertSame('FT', $live->data[0]['status_short']);
        $this->assertSame('cache', $cached->source);
        Http::assertSentCount(1);

        $this->travel(6)->minutes();

        $afterExpiry = $service->forDate('2026-12-19');

        $this->assertSame('live', $afterExpiry->source);
        Http::assertSentCount(2);
    }

    public function test_historical_games_cache_for_seven_days(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/games*' => Http::response(['errors' => [], 'response' => $this->gamePayload()]),
        ]);

        $service = app(NbaGameService::class);

        $service->forDate('2026-12-10');
        $this->travel(6)->hours();
        $cached = $service->forDate('2026-12-10');

        $this->assertSame('cache', $cached->source);
        Http::assertSentCount(1);
    }

    public function test_unsupported_date_is_reported_clearly(): void
    {
        Http::fake([
            'https://nba.test/games*' => Http::response([
                'errors' => ['plan' => 'This date is not available on the free plan.'],
                'response' => [],
            ]),
        ]);

        $result = app(NbaGameService::class)->forDate('2022-03-09');

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('unsupported', $result->status);
        $this->assertStringContainsString('free plan', (string) $result->message);
    }

    public function test_failed_lookup_after_primary_ttl_expiry_still_returns_stale_games(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/games*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->gamePayload()])
                ->push([], 503),
        ]);

        $service = app(NbaGameService::class);

        $service->forDate('2026-12-19');
        $this->travel(6)->minutes();
        $stale = $service->forDate('2026-12-19');

        $this->assertSame('stale', $stale->source);
        $this->assertCount(1, $stale->data);
        $this->assertTrue($stale->stale);
    }

    public function test_empty_game_list_is_cached(): void
    {
        Http::fake([
            'https://nba.test/games*' => Http::response(['errors' => [], 'response' => []]),
        ]);

        $service = app(NbaGameService::class);

        $live = $service->forDate('2026-12-19');
        $cached = $service->forDate('2026-12-19');

        $this->assertSame('empty', $live->status);
        $this->assertSame('cache', $cached->source);
        $this->assertSame('empty', $cached->status);
        Http::assertSentCount(1);
    }
}
