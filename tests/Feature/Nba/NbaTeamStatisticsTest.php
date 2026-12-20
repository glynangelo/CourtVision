<?php

namespace Tests\Feature\Nba;

use App\Services\Nba\NbaApiClient;
use App\Services\Nba\NbaCache;
use App\Services\Nba\NbaTeamService;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NbaTeamStatisticsTest extends TestCase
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
    private function teamStatsRow(array $overrides = []): array
    {
        return array_replace([
            'games' => 82,
            'fastBreakPoints' => 900,
            'pointsInPaint' => 4100,
            'biggestLead' => 1000,
            'secondChancePoints' => 1100,
            'pointsOffTurnovers' => 1400,
            'longestRun' => 500,
            'points' => 8950,
            'fgm' => 3300,
            'fga' => 7200,
            'fgp' => '45.8',
            'ftm' => 1400,
            'fta' => 1800,
            'ftp' => '77.8',
            'tpm' => 1000,
            'tpa' => 2800,
            'tpp' => '35.7',
            'offReb' => 900,
            'defReb' => 2700,
            'totReb' => 3600,
            'assists' => 2100,
            'pFouls' => 1500,
            'steals' => 600,
            'turnovers' => 1100,
            'blocks' => 400,
            'plusMinus' => 0,
        ], $overrides);
    }

    /**
     * @param  array<string, mixed>  $win
     * @param  array<string, mixed>  $loss
     * @return array<string, mixed>
     */
    private function standingsRow(
        int $teamId,
        string $name,
        array $win,
        array $loss,
    ): array {
        return [
            'team' => [
                'id' => $teamId,
                'name' => $name,
                'nickname' => 'Team',
                'code' => 'T'.$teamId,
                'logo' => null,
            ],
            'conference' => ['name' => 'Western Conference', 'rank' => 3],
            'division' => ['name' => 'Pacific', 'rank' => 1],
            'win' => $win,
            'loss' => $loss,
            'gamesBehind' => '5.0',
            'streak' => 'W2',
            'winStreak' => true,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function teamPayload(): array
    {
        return [
            [
                'id' => 17,
                'name' => 'Los Angeles Lakers',
                'nickname' => 'Lakers',
                'code' => 'LAL',
                'city' => 'Los Angeles',
                'logo' => null,
                'allStar' => false,
                'nbaFranchise' => true,
                'leagues' => [
                    'standard' => [
                        'conference' => 'West',
                        'division' => 'Pacific',
                    ],
                ],
            ],
            [
                'id' => 2,
                'name' => 'Boston Celtics',
                'nickname' => 'Celtics',
                'code' => 'BOS',
                'city' => 'Boston',
                'logo' => null,
                'allStar' => false,
                'nbaFranchise' => true,
                'leagues' => [
                    'standard' => [
                        'conference' => 'East',
                        'division' => 'Atlantic',
                    ],
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function lakersStandings(): array
    {
        return $this->standingsRow(
            17,
            'Los Angeles Lakers',
            ['home' => 20, 'away' => 15, 'total' => 0, 'percentage' => '0.000'],
            ['home' => 25, 'away' => 22, 'total' => 0, 'percentage' => '0.000'],
        );
    }

    public function test_team_season_statistics_merge_summary_and_standings_and_cache(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [
                    $this->standingsRow(
                        2,
                        'Boston Celtics',
                        ['home' => 30, 'away' => 25, 'total' => 55, 'percentage' => '0.671'],
                        ['home' => 6, 'away' => 10, 'total' => 16, 'percentage' => '0.195'],
                    ),
                    $this->lakersStandings(),
                ],
            ]),
        ]);

        $service = app(NbaTeamService::class);
        $live = $service->seasonStats(17, 2024);
        $cached = $service->seasonStats(17, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('ok', $live->status);
        $this->assertCount(1, $live->data);

        $stats = $live->data[0];

        $this->assertSame(17, $stats['team_id']);
        $this->assertSame('Los Angeles Lakers', $stats['team_name']);
        $this->assertSame(2024, $stats['season']);
        $this->assertSame(82, $stats['games_played']);
        $this->assertSame(35, $stats['wins']);
        $this->assertSame(47, $stats['losses']);
        $this->assertSame(42.7, $stats['win_pct']);
        $this->assertSame(8950, $stats['points_scored']);
        $this->assertNull($stats['points_allowed']);
        $this->assertSame(3600, $stats['rebounds']);
        $this->assertSame(2100, $stats['assists']);
        $this->assertSame(45.8, $stats['field_goal_pct']);
        $this->assertSame(35.7, $stats['three_point_pct']);

        $this->assertSame('cache', $cached->source);
        $this->assertSame('ok', $cached->status);
        $this->assertSame($live->data, $cached->data);

        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return parse_url($request->url(), PHP_URL_PATH) === '/teams/statistics'
                && ($query['id'] ?? null) === '17'
                && ($query['season'] ?? null) === '2024';
        });
        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return parse_url($request->url(), PHP_URL_PATH) === '/standings'
                && ($query['league'] ?? null) === 'standard'
                && ($query['season'] ?? null) === '2024'
                && ($query['team'] ?? null) === '17';
        });
        Http::assertSentCount(2);
    }

    public function test_cached_team_statistics_handle_missing_wins_and_losses_keys(): void
    {
        Http::fake();

        $cacheKey = 'nba:teams:statistics:17:season:2024:v1';
        $stats = [
            'team_id' => 17,
            'team_name' => 'Los Angeles Lakers',
            'season' => 2024,
            'games_played' => 82,
            'win_pct' => 42.7,
            'points_scored' => 8950,
            'points_allowed' => null,
            'rebounds' => 3600,
            'assists' => 2100,
            'field_goal_pct' => 45.8,
            'three_point_pct' => 35.7,
        ];

        $cases = [
            'wins missing' => ['losses' => 47],
            'losses missing' => ['wins' => 35],
            'both missing' => [],
        ];

        $service = app(NbaTeamService::class);

        foreach ($cases as $label => $record) {
            $cachedStats = array_merge($stats, $record);
            NbaCache::put($cacheKey, [$cachedStats], 3600);

            $result = $service->seasonStats(17, 2024);

            $this->assertSame('cache', $result->source, $label);
            $this->assertSame('ok', $result->status, $label);
            $this->assertSame([$cachedStats], $result->data, $label);

            if ($record === []) {
                $this->assertStringContainsString(
                    'not available in the cached team statistics',
                    (string) $result->message,
                );
            } else {
                $this->assertNull($result->message, $label);
            }
        }

        Http::assertNothingSent();
    }

    public function test_team_statistics_cache_is_keyed_by_team_and_season(): void
    {
        Http::fake(function (ClientRequest $request) {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);
            $path = parse_url($request->url(), PHP_URL_PATH);

            if ($path === '/teams/statistics') {
                $id = (int) ($query['id'] ?? 0);
                $season = (int) ($query['season'] ?? 0);

                return Http::response([
                    'errors' => [],
                    'response' => [$this->teamStatsRow([
                        'points' => $id * 100 + $season,
                    ])],
                ]);
            }

            if ($path === '/standings') {
                $id = (int) ($query['team'] ?? 0);
                $season = (int) ($query['season'] ?? 0);

                return Http::response([
                    'errors' => [],
                    'response' => [
                        $this->standingsRow(
                            $id,
                            'Team '.$id,
                            ['home' => $id, 'away' => 2, 'total' => 0, 'percentage' => '0.000'],
                            ['home' => 1, 'away' => 2, 'total' => 3, 'percentage' => '0.000'],
                        ),
                    ],
                ]);
            }

            return Http::response([], 404);
        });

        $service = app(NbaTeamService::class);

        $lakers2024 = $service->seasonStats(17, 2024);
        $lakers2025 = $service->seasonStats(17, 2025);
        $celtics2024 = $service->seasonStats(2, 2024);
        $lakers2024Cached = $service->seasonStats(17, 2024);
        $lakers2025Cached = $service->seasonStats(17, 2025);
        $celtics2024Cached = $service->seasonStats(2, 2024);

        $this->assertSame('live', $lakers2024->source);
        $this->assertSame(3724, $lakers2024->data[0]['points_scored']);
        $this->assertSame(19, $lakers2024->data[0]['wins']);
        $this->assertSame(3, $lakers2024->data[0]['losses']);

        $this->assertSame('live', $lakers2025->source);
        $this->assertSame(2025, $lakers2025->data[0]['season']);
        $this->assertSame(3725, $lakers2025->data[0]['points_scored']);
        $this->assertSame(19, $lakers2025->data[0]['wins']);

        $this->assertSame('live', $celtics2024->source);
        $this->assertSame(2, $celtics2024->data[0]['team_id']);
        $this->assertSame(2224, $celtics2024->data[0]['points_scored']);
        $this->assertSame(4, $celtics2024->data[0]['wins']);

        $this->assertSame('cache', $lakers2024Cached->source);
        $this->assertSame(3724, $lakers2024Cached->data[0]['points_scored']);
        $this->assertSame('cache', $lakers2025Cached->source);
        $this->assertSame(3725, $lakers2025Cached->data[0]['points_scored']);
        $this->assertSame('cache', $celtics2024Cached->source);
        $this->assertSame(2224, $celtics2024Cached->data[0]['points_scored']);

        Http::assertSentCount(6);
    }

    public function test_team_statistics_cache_expires_after_configured_ttl(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));
        config(['services.nba.cache_ttl.statistics' => 3600]);

        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->seasonStats(17, 2024);
        $this->travel(30)->minutes();
        $cached = $service->seasonStats(17, 2024);
        $this->travel(31)->minutes();
        $refreshed = $service->seasonStats(17, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('cache', $cached->source);
        $this->assertSame('live', $refreshed->source);
        $this->assertSame(8950, $refreshed->data[0]['points_scored']);
        Http::assertSentCount(4);
    }

    public function test_team_statistics_failed_refresh_returns_stale_data(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => [$this->teamStatsRow()]])
                ->push([], 500),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->seasonStats(17, 2024);
        $stale = $service->seasonStats(17, 2024, refresh: true);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertSame('stale', $stale->status);
        $this->assertTrue($stale->stale);
        $this->assertSame($live->data, $stale->data);
        $this->assertNotNull($stale->message);
        Http::assertSentCount(3);
    }

    public function test_team_statistics_failed_request_after_ttl_expiry_returns_stale_data(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/teams/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => [$this->teamStatsRow()]])
                ->push([], 503),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $service = app(NbaTeamService::class);

        $service->seasonStats(17, 2024);
        $this->travel(25)->hours();
        $stale = $service->seasonStats(17, 2024);

        $this->assertSame('stale', $stale->source);
        $this->assertTrue($stale->stale);
        $this->assertSame(8950, $stale->data[0]['points_scored']);
        Http::assertSentCount(3);
    }

    public function test_standings_failure_after_ttl_expiry_returns_stale_team_statistics(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/teams/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => [$this->teamStatsRow()]])
                ->push(['errors' => [], 'response' => [$this->teamStatsRow(['points' => 9000])]]),
            'https://nba.test/standings*' => Http::sequence()
                ->push(['errors' => [], 'response' => [$this->lakersStandings()]])
                ->push([], 503),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->seasonStats(17, 2024);
        $this->travel(25)->hours();
        $stale = $service->seasonStats(17, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertTrue($stale->stale);
        $this->assertSame($live->data, $stale->data);
        $this->assertSame(8950, $stale->data[0]['points_scored']);
        Http::assertSentCount(4);
    }

    public function test_team_statistics_failed_first_request_returns_unavailable(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([], 500),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $result = app(NbaTeamService::class)->seasonStats(17, 2024);

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('provider_error', $result->status);
        $this->assertSame([], $result->data);
        Http::assertSentCount(1);
        Http::assertNotSent(function (ClientRequest $request): bool {
            return parse_url($request->url(), PHP_URL_PATH) === '/standings';
        });
    }

    public function test_team_statistics_empty_response_is_reported_as_empty_and_cached(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->seasonStats(17, 2024);
        $cached = $service->seasonStats(17, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('empty', $live->status);
        $this->assertSame([], $live->data);
        $this->assertNotNull($live->message);

        $this->assertSame('cache', $cached->source);
        $this->assertSame('empty', $cached->status);
        $this->assertSame([], $cached->data);

        Http::assertSentCount(1);
    }

    public function test_team_statistics_unexpected_structure_is_invalid_response(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [
                    ['unexpected' => 'shape'],
                    'not-a-stat-summary',
                ],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $result = app(NbaTeamService::class)->seasonStats(17, 2024);

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('invalid_response', $result->status);
        $this->assertSame([], $result->data);
        $this->assertNotNull($result->message);
        Http::assertSentCount(1);
    }

    public function test_team_statistics_malformed_refresh_returns_stale_data(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => [$this->teamStatsRow()]])
                ->push(['errors' => [], 'response' => [['unexpected' => 'shape']]]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->seasonStats(17, 2024);
        $stale = $service->seasonStats(17, 2024, refresh: true);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertSame($live->data, $stale->data);
        $this->assertStringContainsString('unexpected format', (string) $stale->message);
        Http::assertSentCount(3);
    }

    public function test_missing_standings_returns_explicitly_unavailable_record_and_is_cached(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [],
            ]),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->seasonStats(17, 2024);
        $cached = $service->seasonStats(17, 2024);

        $this->assertSame('live', $live->source);
        $this->assertSame('ok', $live->status);
        $this->assertNull($live->data[0]['team_name']);
        $this->assertNull($live->data[0]['wins']);
        $this->assertNull($live->data[0]['losses']);
        $this->assertNull($live->data[0]['win_pct']);
        $this->assertNull($live->data[0]['points_allowed']);
        $this->assertSame(8950, $live->data[0]['points_scored']);
        $this->assertStringContainsString('Standings data was not returned', (string) $live->message);

        $this->assertSame('cache', $cached->source);
        $this->assertSame($live->data, $cached->data);
        $this->assertStringContainsString('not available in the cached team statistics', (string) $cached->message);
        Http::assertSentCount(2);
    }

    public function test_failed_standings_request_returns_summary_with_unavailable_record(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([], 503),
        ]);

        $result = app(NbaTeamService::class)->seasonStats(17, 2024);

        $this->assertSame('live', $result->source);
        $this->assertSame('ok', $result->status);
        $this->assertNull($result->data[0]['wins']);
        $this->assertNull($result->data[0]['losses']);
        $this->assertNull($result->data[0]['win_pct']);
        $this->assertSame(8950, $result->data[0]['points_scored']);
        $this->assertStringContainsString('Standings data could not be loaded', (string) $result->message);
        Http::assertSentCount(2);
    }

    public function test_team_statistics_derive_missing_totals_and_shooting_percentages(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow([
                    'fgp' => null,
                    'fgm' => 3000,
                    'fga' => 6000,
                    'tpp' => null,
                    'tpm' => 900,
                    'tpa' => 2700,
                    'totReb' => null,
                    'offReb' => 800,
                    'defReb' => 2500,
                ])],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [
                    $this->standingsRow(
                        17,
                        'Los Angeles Lakers',
                        ['home' => 25, 'away' => 25, 'total' => 50, 'percentage' => '0.610'],
                        ['home' => 16, 'away' => 16, 'total' => 32, 'percentage' => '0.390'],
                    ),
                ],
            ]),
        ]);

        $stats = app(NbaTeamService::class)->seasonStats(17, 2024)->data[0];

        $this->assertSame(50.0, $stats['field_goal_pct']);
        $this->assertSame(33.3, $stats['three_point_pct']);
        $this->assertSame(3300, $stats['rebounds']);
        $this->assertSame(50, $stats['wins']);
        $this->assertSame(32, $stats['losses']);
        $this->assertSame(61.0, $stats['win_pct']);
        $this->assertNull($stats['points_allowed']);
    }

    public function test_team_statistics_use_standings_win_percentage_when_record_is_incomplete(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [
                    $this->standingsRow(
                        17,
                        'Los Angeles Lakers',
                        ['total' => 40, 'percentage' => '0.500'],
                        [],
                    ),
                ],
            ]),
        ]);

        $stats = app(NbaTeamService::class)->seasonStats(17, 2024)->data[0];

        $this->assertSame(40, $stats['wins']);
        $this->assertNull($stats['losses']);
        $this->assertSame(50.0, $stats['win_pct']);
    }

    public function test_team_statistics_quota_exhaustion_returns_stale_data(): void
    {
        config(['services.nba.daily_budget' => 2]);

        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
        ]);

        $service = app(NbaTeamService::class);

        $live = $service->seasonStats(17, 2024);
        $stale = $service->seasonStats(17, 2024, refresh: true);

        $this->assertSame('live', $live->source);
        $this->assertSame('stale', $stale->source);
        $this->assertTrue($stale->stale);
        $this->assertStringContainsString('budget', (string) $stale->message);
        $this->assertSame($live->data, $stale->data);
        Http::assertSentCount(2);
    }

    public function test_team_statistics_quota_exhaustion_without_cache_is_reported(): void
    {
        config(['services.nba.daily_budget' => 1]);

        Http::fake(function (ClientRequest $request) {
            if (parse_url($request->url(), PHP_URL_PATH) === '/teams/statistics') {
                return Http::response(['errors' => [], 'response' => [$this->teamStatsRow()]]);
            }

            return Http::response(['errors' => [], 'response' => []]);
        });

        // Reserve the single daily request with another endpoint first.
        app(NbaApiClient::class)->get('/teams');

        $result = app(NbaTeamService::class)->seasonStats(17, 2024);

        $this->assertSame('unavailable', $result->source);
        $this->assertSame('budget_exhausted', $result->status);
        $this->assertSame([], $result->data);
        Http::assertSentCount(1);
    }

    public function test_teams_page_loads_team_statistics_for_selected_team_and_season(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
            'https://nba.test/teams' => Http::response([
                'errors' => [],
                'response' => $this->teamPayload(),
            ]),
        ]);

        $response = $this->get(route('teams', ['team' => 17, 'season' => 2024]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/teams')
            ->has('teams.data', 2)
            ->has('teamOptions', 2)
            ->where('filters.team', 17)
            ->where('filters.season', 2024)
            ->where('seasons.0', 2026)
            ->where('seasons', fn ($seasons): bool => collect($seasons)->contains(2024))
            ->where('teamStats.team_id', 17)
            ->where('teamStats.team_name', 'Los Angeles Lakers')
            ->where('teamStats.season', 2024)
            ->where('teamStats.games_played', 82)
            ->where('teamStats.wins', 35)
            ->where('teamStats.losses', 47)
            ->where('teamStats.win_pct', 42.7)
            ->where('teamStats.points_scored', 8950)
            ->where('teamStats.points_allowed', null)
            ->where('teamStats.rebounds', 3600)
            ->where('teamStats.assists', 2100)
            ->where('teamStats.field_goal_pct', 45.8)
            ->where('teamStats.three_point_pct', 35.7)
            ->where('statsMeta.source', 'live')
            ->where('statsMeta.status', 'ok')
            ->where('meta.source', 'live')
            ->where('meta.status', 'ok')
        );

        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return parse_url($request->url(), PHP_URL_PATH) === '/teams/statistics'
                && ($query['id'] ?? null) === '17'
                && ($query['season'] ?? null) === '2024';
        });
        Http::assertSent(function (ClientRequest $request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return parse_url($request->url(), PHP_URL_PATH) === '/standings'
                && ($query['league'] ?? null) === 'standard'
                && ($query['season'] ?? null) === '2024'
                && ($query['team'] ?? null) === '17';
        });
        Http::assertSentCount(3);

        $cached = $this->get(route('teams', ['team' => 17, 'season' => 2024]));

        $cached->assertInertia(fn (Assert $page) => $page
            ->where('meta.source', 'cache')
            ->where('statsMeta.source', 'cache')
            ->where('teamStats.wins', 35)
        );
        Http::assertSentCount(3);

        $nextSeason = $this->get(route('teams', ['team' => 17, 'season' => 2025]));

        $nextSeason->assertInertia(fn (Assert $page) => $page
            ->where('filters.season', 2025)
            ->where('teamStats.season', 2025)
            ->where('statsMeta.source', 'live')
            ->where('meta.source', 'cache')
        );
        Http::assertSentCount(5);
    }

    public function test_teams_page_directory_only_does_not_request_statistics(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
            'https://nba.test/teams' => Http::response([
                'errors' => [],
                'response' => $this->teamPayload(),
            ]),
        ]);

        $response = $this->get(route('teams', ['q' => 'lakers']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/teams')
            ->has('teams.data', 1)
            ->where('filters.q', 'lakers')
            ->where('filters.team', null)
            ->where('filters.season', 2026)
            ->where('teamStats', null)
            ->where('statsMeta.source', 'none')
            ->where('statsMeta.status', 'idle')
            ->where('meta.source', 'live')
        );
        Http::assertSentCount(1);
        Http::assertNotSent(function (ClientRequest $request): bool {
            $path = parse_url($request->url(), PHP_URL_PATH);

            return $path === '/teams/statistics' || $path === '/standings';
        });
    }

    public function test_teams_page_reports_statistics_failures_without_hiding_directory(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([], 500),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
            'https://nba.test/teams' => Http::response([
                'errors' => [],
                'response' => $this->teamPayload(),
            ]),
        ]);

        $response = $this->get(route('teams', ['team' => 17, 'season' => 2024]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/teams')
            ->has('teams.data', 2)
            ->where('teamStats', null)
            ->where('statsMeta.source', 'unavailable')
            ->where('statsMeta.status', 'provider_error')
            ->where('meta.source', 'live')
        );
        Http::assertSentCount(2);
        Http::assertNotSent(function (ClientRequest $request): bool {
            return parse_url($request->url(), PHP_URL_PATH) === '/standings';
        });
    }

    public function test_teams_page_reports_empty_statistics_gracefully(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
            'https://nba.test/teams' => Http::response([
                'errors' => [],
                'response' => $this->teamPayload(),
            ]),
        ]);

        $response = $this->get(route('teams', ['team' => 17, 'season' => 2024]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/teams')
            ->has('teams.data', 2)
            ->where('teamStats', null)
            ->where('statsMeta.source', 'live')
            ->where('statsMeta.status', 'empty')
        );
        Http::assertSentCount(2);
    }

    public function test_teams_page_rejects_invalid_team_and_season_parameters(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        $this->get(route('teams', ['team' => 0]))
            ->assertSessionHasErrors('team');
        $this->get(route('teams', ['team' => 'not-a-team']))
            ->assertSessionHasErrors('team');
        $this->get(route('teams', ['team' => 17, 'season' => 'not-a-season']))
            ->assertSessionHasErrors('season');
        $this->get(route('teams', ['team' => 17, 'season' => 2014]))
            ->assertSessionHasErrors('season');
        $this->get(route('teams', ['team' => 17, 'season' => 2027]))
            ->assertSessionHasErrors('season');
        $this->get(route('teams', ['team' => 17, 'stats_refresh' => 'not-a-boolean']))
            ->assertSessionHasErrors('stats_refresh');

        Http::assertNothingSent();
    }

    public function test_teams_page_stats_refresh_only_refreshes_statistics(): void
    {
        Http::fake([
            'https://nba.test/teams/statistics*' => Http::sequence()
                ->push(['errors' => [], 'response' => [$this->teamStatsRow()]])
                ->push(['errors' => [], 'response' => [$this->teamStatsRow(['points' => 9000])]]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
            'https://nba.test/teams' => Http::response([
                'errors' => [],
                'response' => $this->teamPayload(),
            ]),
        ]);

        $this->get(route('teams', ['team' => 17, 'season' => 2024]));
        Http::assertSentCount(3);

        $response = $this->get(route('teams', [
            'team' => 17,
            'season' => 2024,
            'stats_refresh' => 1,
        ]));

        $response->assertInertia(fn (Assert $page) => $page
            ->where('meta.source', 'cache')
            ->where('statsMeta.source', 'live')
            ->where('teamStats.points_scored', 9000)
        );
        Http::assertSentCount(5);
    }

    public function test_teams_page_statistics_quota_exhaustion_keeps_directory_available(): void
    {
        config(['services.nba.daily_budget' => 1]);

        Http::fake([
            'https://nba.test/teams/statistics*' => Http::response([
                'errors' => [],
                'response' => [$this->teamStatsRow()],
            ]),
            'https://nba.test/standings*' => Http::response([
                'errors' => [],
                'response' => [$this->lakersStandings()],
            ]),
            'https://nba.test/teams' => Http::response([
                'errors' => [],
                'response' => $this->teamPayload(),
            ]),
        ]);

        $this->get(route('teams'));

        $response = $this->get(route('teams', ['team' => 17, 'season' => 2024]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/teams')
            ->has('teams.data', 2)
            ->where('teamStats', null)
            ->where('meta.source', 'cache')
            ->where('statsMeta.source', 'unavailable')
            ->where('statsMeta.status', 'budget_exhausted')
        );
        Http::assertSentCount(1);
    }
}
