<?php

namespace Tests\Feature\Nba;

use App\Services\Nba\NbaPlayerService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class NbaPlayerServiceTest extends TestCase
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
    private function playerPayload(): array
    {
        return [
            [
                'id' => 265,
                'firstname' => 'LeBron',
                'lastname' => 'James',
                'birth' => ['date' => '1984-12-30', 'country' => 'USA'],
                'height' => ['feets' => '6', 'inches' => '9', 'meters' => '2.06'],
                'weight' => ['pounds' => '250', 'kilograms' => '113.4'],
                'college' => 'None',
                'position' => 'Forward',
                'jersey' => '23',
                'teamId' => 8,
                'nba' => ['start' => 2003, 'pro' => 22],
            ],
        ];
    }

    public function test_search_returns_normalized_profiles_and_caches_them(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response(['errors' => [], 'response' => $this->playerPayload()]),
        ]);

        $service = app(NbaPlayerService::class);

        $live = $service->search('LeBron');
        $cached = $service->search(' lebron ');

        $this->assertSame('live', $live->source);
        $this->assertCount(1, $live->data);
        $this->assertSame('LeBron James', $live->data[0]['name']);
        $this->assertSame('2.06 m', $live->data[0]['height']);
        $this->assertSame('113.4 kg', $live->data[0]['weight']);
        $this->assertSame(8, $live->data[0]['team_id']);
        $this->assertSame('cache', $cached->source);
        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['search'] ?? null) === 'LeBron';
        });
        Http::assertSentCount(1);
    }

    public function test_search_full_name_queries_surname_and_narrows_results(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response([
                'errors' => [],
                'response' => [
                    ['id' => 265, 'firstname' => 'LeBron', 'lastname' => 'James'],
                    ['id' => 999, 'firstname' => 'James', 'lastname' => 'Harden'],
                ],
            ]),
        ]);

        $result = app(NbaPlayerService::class)->search('  LeBron   James  ');

        $this->assertSame('ok', $result->status);
        $this->assertSame('live', $result->source);
        $this->assertCount(1, $result->data);
        $this->assertSame('LeBron James', $result->data[0]['name']);
        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['search'] ?? null) === 'James';
        });
        Http::assertSentCount(1);
    }

    public function test_search_supports_partial_surname_terms(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response(['errors' => [], 'response' => $this->playerPayload()]),
        ]);

        $result = app(NbaPlayerService::class)->search('Jame');

        $this->assertSame('ok', $result->status);
        $this->assertCount(1, $result->data);
        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['search'] ?? null) === 'Jame';
        });
    }

    public function test_find_by_id_handles_missing_fields_gracefully(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response([
                'errors' => [],
                'response' => [
                    ['id' => 7, 'firstname' => 'Mystery', 'lastname' => 'Player'],
                ],
            ]),
        ]);

        $result = app(NbaPlayerService::class)->find(7);

        $this->assertSame('ok', $result->status);
        $this->assertSame('Mystery Player', $result->data[0]['name']);
        $this->assertNull($result->data[0]['height']);
        $this->assertNull($result->data[0]['position']);
        $this->assertNull($result->data[0]['team_id']);
        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['id'] ?? null) === '7'
                && ! array_key_exists('search', $query)
                && ! array_key_exists('name', $query);
        });
    }

    public function test_blank_search_is_idle_and_makes_no_request(): void
    {
        $result = app(NbaPlayerService::class)->search('   ');

        $this->assertSame('idle', $result->status);
        $this->assertSame('none', $result->source);
        Http::assertNothingSent();
    }

    public function test_empty_search_result_is_reported_as_empty(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response(['errors' => [], 'response' => []]),
        ]);

        $result = app(NbaPlayerService::class)->search('Nobody');

        $this->assertTrue($result->status === 'empty');
        $this->assertSame([], $result->data);
    }

    public function test_failed_search_reports_provider_error(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response([], 500),
        ]);

        $result = app(NbaPlayerService::class)->search('LeBron James');

        $this->assertSame('provider_error', $result->status);
        $this->assertSame('unavailable', $result->source);
        $this->assertSame([], $result->data);
        $this->assertNotNull($result->message);
    }

    public function test_failed_search_refresh_returns_stale_results(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->playerPayload()])
                ->push([], 500),
        ]);

        $service = app(NbaPlayerService::class);

        $service->search('LeBron James');
        $stale = $service->search('LeBron James', refresh: true);

        $this->assertSame('stale', $stale->source);
        $this->assertCount(1, $stale->data);
        $this->assertTrue($stale->stale);
    }

    public function test_failed_lookup_after_primary_ttl_expiry_still_returns_stale_player_data(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/players*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->playerPayload()])
                ->push([], 500),
        ]);

        $service = app(NbaPlayerService::class);

        $service->find(265);
        $this->travel(25)->hours();
        $stale = $service->find(265);

        $this->assertSame('stale', $stale->source);
        $this->assertCount(1, $stale->data);
        $this->assertTrue($stale->stale);
    }

    public function test_failed_refresh_returns_stale_player_data(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->playerPayload()])
                ->push([], 500),
        ]);

        $service = app(NbaPlayerService::class);

        $service->find(265);
        $stale = $service->find(265, refresh: true);

        $this->assertSame('stale', $stale->source);
        $this->assertCount(1, $stale->data);
        $this->assertTrue($stale->stale);
    }
}
