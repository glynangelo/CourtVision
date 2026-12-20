<?php

namespace Tests\Feature\Nba;

use App\Services\Nba\NbaApiClient;
use App\Services\Nba\NbaPlayerService;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NbaPlayerStatisticsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.nba.key' => 'test-key',
            'services.nba.url' => 'https://nba.test',
            'services.nba.daily_budget' => 85,
            'services.nba.per_minute_limit' => 10,
            'services.nba.cache_ttl.statistics' => 86400,
        ]);

        Cache::flush();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function statRow(int $gameId, array $overrides = []): array
    {
        return array_replace([
            'player' => [
                'id' => 265,
                'firstname' => 'LeBron',
                'lastname' => 'James',
            ],
            'team' => [
                'id' => 17,
                'name' => 'Los Angeles Lakers',
                'nickname' => 'Lakers',
                'code' => 'LAL',
                'logo' => null,
            ],
            'game' => ['id' => $gameId],
            'points' => 30,
            'pos' => 'SF',
            'min' => '34:30',
            'fgm' => 10,
            'fga' => 20,
            'fgp' => '50.0',
            'ftm' => 7,
            'fta' => 8,
            'ftp' => '87.5',
            'tpm' => 3,
            'tpa' => 6,
            'tpp' => '50.0',
            'offReb' => 2,
            'defReb' => 6,
            'totReb' => 8,
            'assists' => 6,
            'pFouls' => 1,
            'steals' => 2,
            'turnovers' => 3,
            'blocks' => 1,
            'plusMinus' => '+12',
            'comment' => null,
        ], $overrides);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function aggregateRows(): array
    {
        return [
            $this->statRow(1),
            $this->statRow(2, [
                'min' => '30',
                'points' => 20,
                'fgm' => 4,
                'fga' => 16,
                'fgp' => '25.0',
                'ftm' => 2,
                'fta' => 2,
                'ftp' => '100.0',
                'tpm' => 0,
                'tpa' => 5,
                'tpp' => '0.0',
                'offReb' => 1,
                'defReb' => 5,
                'totReb' => 6,
                'assists' => 4,
                'steals' => 0,
                'turnovers' => 1,
                'blocks' => 2,
            ]),
            $this->statRow(3, [
                'min' => '--',
                'points' => null,
                'fgm' => null,
                'fga' => null,
                'fgp' => null,
                'ftm' => null,
                'fta' => null,
                'ftp' => null,
                'tpm' => null,
                'tpa' => null,
                'tpp' => null,
                'offReb' => null,
                'defReb' => null,
                'totReb' => null,
                'assists' => null,
                'steals' => null,
                'turnovers' => null,
                'blocks' => null,
            ]),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function playerProfile(): array
    {
        return [
            'id' => 265,
            'firstname' => 'LeBron',
            'lastname' => 'James',
            'position' => 'Forward',
            'jersey' => '23',
            'teamId' => 17,
        ];
    }

    /**
     * @param  array<int, mixed>  $statsRows
     * @param  array<int, mixed>  $profiles
     */
    private function fakePlayerProvider(
        array $statsRows,
        array $profiles,
        int $statsStatus = 200,
    ): void {
        Http::fake(function (ClientRequest $request) use ($statsRows, $profiles, $statsStatus) {
            $path = parse_url($request->url(), PHP_URL_PATH);

            if ($path === '/players/statistics') {
                if ($statsStatus !== 200) {
                    return Http::response([], $statsStatus);
                }

                return Http::response(['errors' => [], 'response' => $statsRows]);
            }

            if ($path === '/players') {
                return Http::response(['errors' => [], 'response' => $profiles]);
            }

            return Http::response([], 404);
        });
    }

    public function test_player_season_statistics_aggregate_game_lines_and_cache(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => $this->aggregateRows(),
            ]),
        ]);

        $service = app(NbaPlayerService::class);

        $live = $service->seasonStats(265, 2024);
        $cached = $service->seasonStats(265, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('ok', $live->status);
        $this->assertCount(1, $live->data);

        $stats = $live->data[0];

        $this->assertSame(265, $stats['player_id']);
        $this->assertSame('LeBron James', $stats['player_name']);
        $this->assertSame(2024, $stats['season']);
        $this->assertSame(17, $stats['team_id']);
        $this->assertSame('Los Angeles Lakers', $stats['team_name']);
        $this->assertSame(2, $stats['games_played']);
        $this->assertSame(32.3, $stats['minutes']);
        $this->assertSame(25.0, $stats['ppg']);
        $this->assertSame(7.0, $stats['rpg']);
        $this->assertSame(5.0, $stats['apg']);
        $this->assertSame(1.0, $stats['spg']);
        $this->assertSame(1.5, $stats['bpg']);
        $this->assertSame(2.0, $stats['topg']);
        $this->assertSame(38.9, $stats['fg_pct']);
        $this->assertSame(27.3, $stats['three_point_pct']);
        $this->assertSame(90.0, $stats['ft_pct']);

        $this->assertSame('cache', $cached->source);
        $this->assertSame($live->data, $cached->data);
        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['id'] ?? null) === '265'
                && ($query['season'] ?? null) === '2024';
        });
        Http::assertSentCount(1);
    }

    public function test_player_statistics_cache_is_keyed_by_player_and_season(): void
    {
        Http::fake(function (ClientRequest $request) {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);
            $id = (int) ($query['id'] ?? 0);
            $season = (int) ($query['season'] ?? 0);

            $points = match ([$id, $season]) {
                [265, 2024] => 30,
                [265, 2025] => 10,
                [8, 2024] => 5,
                default => 0,
            };

            return Http::response([
                'errors' => [],
                'response' => [
                    $this->statRow(1, [
                        'player' => ['id' => $id, 'firstname' => 'Test', 'lastname' => 'Player'],
                        'points' => $points,
                        'fgm' => 0,
                        'fga' => 0,
                        'tpm' => 0,
                        'tpa' => 0,
                        'ftm' => 0,
                        'fta' => 0,
                    ]),
                ],
            ]);
        });

        $service = app(NbaPlayerService::class);

        $first = $service->seasonStats(265, 2024);
        $second = $service->seasonStats(265, 2025);
        $third = $service->seasonStats(8, 2024);
        $cached = $service->seasonStats(265, 2024);

        $this->assertSame('live', $first->source);
        $this->assertSame(30.0, $first->data[0]['ppg']);
        $this->assertSame('live', $second->source);
        $this->assertSame(2025, $second->data[0]['season']);
        $this->assertSame(10.0, $second->data[0]['ppg']);
        $this->assertSame('live', $third->source);
        $this->assertSame(8, $third->data[0]['player_id']);
        $this->assertSame(5.0, $third->data[0]['ppg']);
        $this->assertSame('cache', $cached->source);
        $this->assertSame(30.0, $cached->data[0]['ppg']);
        Http::assertSentCount(3);
    }

    public function test_player_statistics_cache_expires_after_configured_ttl(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));
        config(['services.nba.cache_ttl.statistics' => 3600]);

        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => $this->aggregateRows(),
            ]),
        ]);

        $service = app(NbaPlayerService::class);

        $live = $service->seasonStats(265, 2024);
        $this->travel(30)->minutes();
        $cached = $service->seasonStats(265, 2024);
        $this->travel(31)->minutes();
        $refreshed = $service->seasonStats(265, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('cache', $cached->source);
        $this->assertSame('live', $refreshed->source);
        $this->assertSame(25.0, $refreshed->data[0]['ppg']);
        Http::assertSentCount(2);
    }

    public function test_player_statistics_failed_refresh_returns_stale_data(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->aggregateRows()])
                ->push([], 500),
        ]);

        $service = app(NbaPlayerService::class);

        $live = $service->seasonStats(265, 2024);
        $stale = $service->seasonStats(265, 2024, refresh: true);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertSame('stale', $stale->status);
        $this->assertTrue($stale->stale);
        $this->assertSame($live->data, $stale->data);
        $this->assertNotNull($stale->message);
        Http::assertSentCount(2);
    }

    public function test_player_statistics_failed_request_after_ttl_expiry_returns_stale_data(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/players/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->aggregateRows()])
                ->push([], 503),
        ]);

        $service = app(NbaPlayerService::class);

        $service->seasonStats(265, 2024);
        $this->travel(25)->hours();
        $stale = $service->seasonStats(265, 2024);

        $this->assertSame('stale', $stale->source);
        $this->assertTrue($stale->stale);
        $this->assertSame(25.0, $stale->data[0]['ppg']);
        Http::assertSentCount(2);
    }

    public function test_player_statistics_failed_first_request_returns_unavailable(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([], 500),
        ]);

        $result = app(NbaPlayerService::class)->seasonStats(265, 2024);

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('provider_error', $result->status);
        $this->assertSame([], $result->data);
        $this->assertNotNull($result->message);
    }

    public function test_player_statistics_empty_response_is_reported_as_empty_and_cached(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => [],
            ]),
        ]);

        $service = app(NbaPlayerService::class);

        $live = $service->seasonStats(265, 2024);
        $cached = $service->seasonStats(265, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('empty', $live->status);
        $this->assertSame([], $live->data);
        $this->assertNotNull($live->message);
        $this->assertSame('cache', $cached->source);
        $this->assertSame('empty', $cached->status);
        $this->assertSame([], $cached->data);
        Http::assertSentCount(1);
    }

    public function test_player_statistics_unexpected_structure_is_invalid_response(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => [
                    ['unexpected' => 'shape'],
                    'not-a-stat-line',
                ],
            ]),
        ]);

        $result = app(NbaPlayerService::class)->seasonStats(265, 2024);

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('invalid_response', $result->status);
        $this->assertSame([], $result->data);
        $this->assertNotNull($result->message);
    }

    public function test_player_statistics_malformed_refresh_returns_stale_data(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->aggregateRows()])
                ->push(['errors' => [], 'response' => [['unexpected' => 'shape']]]),
        ]);

        $service = app(NbaPlayerService::class);

        $live = $service->seasonStats(265, 2024);
        $stale = $service->seasonStats(265, 2024, refresh: true);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertSame($live->data, $stale->data);
        $this->assertStringContainsString('unexpected format', (string) $stale->message);
    }

    public function test_player_statistics_ignore_mismatched_players(): void
    {
        $rows = $this->aggregateRows();
        $rows[] = $this->statRow(99, [
            'player' => ['id' => 999, 'firstname' => 'Other', 'lastname' => 'Player'],
            'min' => '48',
            'points' => 100,
            'totReb' => 50,
            'assists' => 25,
        ]);

        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => $rows,
            ]),
        ]);

        $result = app(NbaPlayerService::class)->seasonStats(265, 2024);

        $this->assertSame('ok', $result->status);
        $this->assertSame(2, $result->data[0]['games_played']);
        $this->assertSame(25.0, $result->data[0]['ppg']);
        $this->assertSame(7.0, $result->data[0]['rpg']);
        $this->assertSame(5.0, $result->data[0]['apg']);
    }

    public function test_player_statistics_ignore_rows_with_missing_player_id(): void
    {
        $rows = $this->aggregateRows();
        $rows[] = $this->statRow(99, [
            'player' => ['firstname' => 'Missing', 'lastname' => 'Id'],
            'min' => '48',
            'points' => 100,
            'totReb' => 50,
            'assists' => 25,
        ]);

        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => $rows,
            ]),
        ]);

        $result = app(NbaPlayerService::class)->seasonStats(265, 2024);

        $this->assertSame('ok', $result->status);
        $this->assertSame(2, $result->data[0]['games_played']);
        $this->assertSame(25.0, $result->data[0]['ppg']);
        $this->assertSame(7.0, $result->data[0]['rpg']);
        $this->assertSame(5.0, $result->data[0]['apg']);
    }

    public function test_player_statistics_ignore_duplicate_game_ids(): void
    {
        $rows = $this->aggregateRows();
        $rows[] = $this->statRow(2, [
            'min' => '40',
            'points' => 99,
            'totReb' => 20,
            'assists' => 15,
        ]);

        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => $rows,
            ]),
        ]);

        $stats = app(NbaPlayerService::class)->seasonStats(265, 2024)->data[0];

        $this->assertSame(2, $stats['games_played']);
        $this->assertSame(32.3, $stats['minutes']);
        $this->assertSame(25.0, $stats['ppg']);
        $this->assertSame(7.0, $stats['rpg']);
        $this->assertSame(5.0, $stats['apg']);
    }

    public function test_player_statistics_zero_values_are_not_treated_as_missing(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => [
                    $this->statRow(1, [
                        'min' => '5',
                        'points' => 0,
                        'totReb' => 0,
                        'assists' => 0,
                        'steals' => null,
                        'blocks' => null,
                        'turnovers' => null,
                        'fgm' => 0,
                        'fga' => 0,
                        'tpm' => 0,
                        'tpa' => 0,
                        'ftm' => 0,
                        'fta' => 0,
                    ]),
                ],
            ]),
        ]);

        $stats = app(NbaPlayerService::class)->seasonStats(265, 2024)->data[0];

        $this->assertSame(1, $stats['games_played']);
        $this->assertSame(5.0, $stats['minutes']);
        $this->assertSame(0.0, $stats['ppg']);
        $this->assertSame(0.0, $stats['rpg']);
        $this->assertSame(0.0, $stats['apg']);
        $this->assertNull($stats['spg']);
        $this->assertNull($stats['bpg']);
        $this->assertNull($stats['topg']);
        $this->assertNull($stats['fg_pct']);
        $this->assertNull($stats['three_point_pct']);
        $this->assertNull($stats['ft_pct']);
    }

    public function test_player_statistics_parse_minutes_formats_and_preserve_games_played(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => [
                    $this->statRow(1, ['min' => '16', 'points' => 10]),
                    $this->statRow(2, ['min' => '23:01', 'points' => 20]),
                    $this->statRow(3, ['min' => null, 'points' => 5]),
                    $this->statRow(4, ['min' => '--', 'points' => null]),
                ],
            ]),
        ]);

        $stats = app(NbaPlayerService::class)->seasonStats(265, 2024)->data[0];

        $this->assertSame(3, $stats['games_played']);
        $this->assertSame(19.5, $stats['minutes']);
        $this->assertSame(11.7, $stats['ppg']);
    }

    public function test_player_statistics_quota_exhaustion_returns_stale_data(): void
    {
        config(['services.nba.daily_budget' => 1]);

        Http::fake([
            'https://nba.test/players/statistics*' => Http::response([
                'errors' => [],
                'response' => $this->aggregateRows(),
            ]),
        ]);

        $service = app(NbaPlayerService::class);

        $live = $service->seasonStats(265, 2024);
        $stale = $service->seasonStats(265, 2024, refresh: true);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertTrue($stale->stale);
        $this->assertStringContainsString('budget', (string) $stale->message);
        $this->assertSame($live->data, $stale->data);
        Http::assertSentCount(1);
    }

    public function test_player_statistics_quota_exhaustion_without_cache_is_reported(): void
    {
        config(['services.nba.daily_budget' => 1]);

        Http::fake(function (ClientRequest $request) {
            if (str_contains($request->url(), '/players/statistics')) {
                return Http::response(['errors' => [], 'response' => $this->aggregateRows()]);
            }

            return Http::response(['errors' => [], 'response' => []]);
        });

        // Reserve the single daily request with another endpoint first.
        app(NbaApiClient::class)->get('/teams');

        $result = app(NbaPlayerService::class)->seasonStats(265, 2024);

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('budget_exhausted', $result->status);
        $this->assertSame([], $result->data);
        Http::assertSentCount(1);
    }

    public function test_players_page_loads_player_statistics_for_selected_player_and_season(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/players/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->aggregateRows()])
                ->push(['errors' => [], 'response' => [$this->statRow(1, ['points' => 10])]]),
            'https://nba.test/players*' => Http::response([
                'errors' => [],
                'response' => [$this->playerProfile()],
            ]),
        ]);

        $response = $this->get(route('players', ['id' => 265, 'season' => 2024]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 1)
            ->where('players.data.0.id', 265)
            ->where('filters.id', 265)
            ->where('filters.season', 2024)
            ->where('hasQuery', true)
            ->where('seasons.0', 2026)
            ->where('seasons', fn ($seasons): bool => collect($seasons)->contains(2024))
            ->where('playerStats.player_id', 265)
            ->where('playerStats.season', 2024)
            ->where('playerStats.games_played', 2)
            ->where('playerStats.ppg', 25)
            ->where('playerStats.rpg', 7)
            ->where('playerStats.apg', 5)
            ->where('playerStats.fg_pct', 38.9)
            ->where('playerStats.three_point_pct', 27.3)
            ->where('playerStats.ft_pct', 90)
            ->where('statsMeta.source', 'live')
            ->where('statsMeta.status', 'ok')
            ->where('meta.source', 'live')
        );

        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return parse_url($request->url(), PHP_URL_PATH) === '/players/statistics'
                && ($query['id'] ?? null) === '265'
                && ($query['season'] ?? null) === '2024';
        });
        Http::assertSentCount(2);

        $cached = $this->get(route('players', ['id' => 265, 'season' => 2024]));

        $cached->assertInertia(fn (Assert $page) => $page
            ->where('meta.source', 'cache')
            ->where('statsMeta.source', 'cache')
            ->where('playerStats.ppg', 25)
        );
        Http::assertSentCount(2);

        $nextSeason = $this->get(route('players', ['id' => 265, 'season' => 2025]));

        $nextSeason->assertInertia(fn (Assert $page) => $page
            ->where('filters.season', 2025)
            ->where('playerStats.season', 2025)
            ->where('playerStats.ppg', 10)
            ->where('statsMeta.source', 'live')
        );
        Http::assertSentCount(3);
    }

    public function test_players_page_search_only_does_not_request_statistics(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));
        $this->fakePlayerProvider($this->aggregateRows(), [$this->playerProfile()]);

        $response = $this->get(route('players', ['q' => 'LeBron']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 1)
            ->where('filters.season', 2026)
            ->where('playerStats', null)
            ->where('statsMeta.source', 'none')
            ->where('statsMeta.status', 'idle')
            ->where('meta.source', 'live')
        );
        Http::assertSentCount(1);
        Http::assertNotSent(function (ClientRequest $request): bool {
            return parse_url($request->url(), PHP_URL_PATH) === '/players/statistics';
        });
    }

    public function test_players_page_reports_statistics_failures_without_hiding_profile(): void
    {
        $this->fakePlayerProvider([], [$this->playerProfile()], 500);

        $response = $this->get(route('players', ['id' => 265, 'season' => 2024]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 1)
            ->where('playerStats', null)
            ->where('statsMeta.source', 'unavailable')
            ->where('statsMeta.status', 'provider_error')
            ->where('meta.source', 'live')
        );
    }

    public function test_players_page_reports_empty_statistics_gracefully(): void
    {
        $this->fakePlayerProvider([], [$this->playerProfile()]);

        $response = $this->get(route('players', ['id' => 265, 'season' => 2024]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 1)
            ->where('playerStats', null)
            ->where('statsMeta.source', 'live')
            ->where('statsMeta.status', 'empty')
        );
    }

    public function test_players_page_rejects_invalid_season_and_identifier(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        $this->get(route('players', ['id' => 265, 'season' => 'not-a-season']))
            ->assertSessionHasErrors('season');
        $this->get(route('players', ['id' => 265, 'season' => 2014]))
            ->assertSessionHasErrors('season');
        $this->get(route('players', ['id' => 265, 'season' => 2027]))
            ->assertSessionHasErrors('season');
        $this->get(route('players', ['id' => 0]))
            ->assertSessionHasErrors('id');

        Http::assertNothingSent();
    }

    public function test_players_page_stats_refresh_only_refreshes_statistics(): void
    {
        Http::fake([
            'https://nba.test/players/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => $this->aggregateRows()])
                ->push(['errors' => [], 'response' => [$this->statRow(1, ['points' => 12])]]),
            'https://nba.test/players*' => Http::response([
                'errors' => [],
                'response' => [$this->playerProfile()],
            ]),
        ]);

        $this->get(route('players', ['id' => 265, 'season' => 2024]));
        Http::assertSentCount(2);

        $response = $this->get(route('players', [
            'id' => 265,
            'season' => 2024,
            'stats_refresh' => 1,
        ]));

        $response->assertInertia(fn (Assert $page) => $page
            ->where('meta.source', 'cache')
            ->where('statsMeta.source', 'live')
            ->where('playerStats.ppg', 12)
        );
        Http::assertSentCount(3);
    }
}
