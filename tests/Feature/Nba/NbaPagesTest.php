<?php

namespace Tests\Feature\Nba;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NbaPagesTest extends TestCase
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
    private function teamPayload(int $count = 15): array
    {
        $teams = [];

        for ($i = 1; $i <= $count; $i++) {
            $teams[] = [
                'id' => $i,
                'name' => $i === 1 ? 'Los Angeles Lakers' : sprintf('Team %02d', $i),
                'nickname' => $i === 1 ? 'Lakers' : 'Team',
                'code' => sprintf('T%02d', $i),
                'city' => 'City '.$i,
                'logo' => null,
                'allStar' => false,
                'nbaFranchise' => true,
                'leagues' => [
                    'standard' => [
                        'conference' => $i % 2 === 0 ? 'East' : 'West',
                        'division' => $i % 2 === 0 ? 'Atlantic' : 'Pacific',
                    ],
                ],
            ];
        }

        return $teams;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function playerPayload(int $count = 1): array
    {
        $players = [];

        for ($i = 1; $i <= $count; $i++) {
            $players[] = [
                'id' => 100 + $i,
                'firstname' => 'Player',
                'lastname' => sprintf('%02d', $i),
                'position' => 'Guard',
                'jersey' => (string) $i,
                'teamId' => 8,
            ];
        }

        return $players;
    }

    public function test_teams_page_renders_real_data_with_server_side_pagination_and_filters(): void
    {
        Http::fake([
            'https://nba.test/teams*' => Http::response(['errors' => [], 'response' => $this->teamPayload()]),
        ]);

        $firstPage = $this->get(route('teams'));

        $firstPage->assertOk();
        $firstPage->assertInertia(fn (Assert $page) => $page
            ->component('nba/teams')
            ->has('teams.data', 12)
            ->where('teams.total', 15)
            ->where('teams.current_page', 1)
            ->where('meta.source', 'live')
            ->where('meta.status', 'ok')
            ->where('meta.quota.used', 1)
            ->has('conferences', 2)
            ->has('divisions', 2)
        );

        $secondPage = $this->get(route('teams', ['page' => 2]));

        $secondPage->assertOk();
        $secondPage->assertInertia(fn (Assert $page) => $page
            ->has('teams.data', 3)
            ->where('teams.current_page', 2)
            ->where('meta.source', 'cache')
            ->where('meta.quota.used', 1)
        );

        $search = $this->get(route('teams', ['q' => 'lakers']));

        $search->assertInertia(fn (Assert $page) => $page
            ->has('teams.data', 1)
            ->where('teams.data.0.name', 'Los Angeles Lakers')
            ->where('filters.q', 'lakers')
        );

        $filtered = $this->get(route('teams', ['conference' => 'East']));

        $filtered->assertInertia(fn (Assert $page) => $page
            ->has('teams.data', 7)
            ->where('teams.total', 7)
            ->where('filters.conference', 'East')
        );

        Http::assertSentCount(1);
    }

    public function test_players_page_does_not_call_provider_until_search_is_submitted(): void
    {
        $response = $this->get(route('players'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->where('meta.status', 'idle')
            ->where('meta.source', 'none')
            ->where('hasQuery', false)
            ->has('players.data', 0)
        );

        Http::assertNothingSent();
    }

    public function test_players_page_searches_and_paginates_results(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response(['errors' => [], 'response' => $this->playerPayload(12)]),
        ]);

        $response = $this->get(route('players', ['q' => 'Player']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 9)
            ->where('players.total', 12)
            ->where('meta.source', 'live')
            ->where('meta.quota.used', 1)
            ->where('hasQuery', true)
            ->where('filters.q', 'Player')
        );

        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['search'] ?? null) === 'Player';
        });

        $secondPage = $this->get(route('players', ['q' => 'Player', 'page' => 2]));

        $secondPage->assertInertia(fn (Assert $page) => $page
            ->has('players.data', 3)
            ->where('players.current_page', 2)
            ->where('meta.source', 'cache')
        );

        Http::assertSentCount(1);
    }

    public function test_players_page_can_look_up_a_player_by_id(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response(['errors' => [], 'response' => $this->playerPayload()]),
        ]);

        $response = $this->get(route('players', ['id' => 265]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 1)
            ->where('filters.id', 265)
            ->where('hasQuery', true)
        );

        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['id'] ?? null) === '265' && ! array_key_exists('search', $query);
        });
    }

    public function test_players_page_full_name_search_queries_provider_by_surname_and_filters(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response([
                'errors' => [],
                'response' => [
                    ['id' => 265, 'firstname' => 'LeBron', 'lastname' => 'James', 'teamId' => 8],
                    ['id' => 999, 'firstname' => 'James', 'lastname' => 'Harden', 'teamId' => 9],
                ],
            ]),
        ]);

        $response = $this->get(route('players', ['q' => 'LeBron James']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 1)
            ->where('players.total', 1)
            ->where('players.data.0.id', 265)
            ->where('players.data.0.name', 'LeBron James')
            ->where('filters.q', 'LeBron James')
            ->where('hasQuery', true)
            ->where('meta.source', 'live')
            ->where('meta.status', 'ok')
        );
        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['search'] ?? null) === 'James'
                && ! str_contains($request->url(), 'LeBron');
        });
    }

    public function test_players_page_supports_partial_name_search(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response(['errors' => [], 'response' => $this->playerPayload()]),
        ]);

        $response = $this->get(route('players', ['q' => 'Jame']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 1)
            ->where('filters.q', 'Jame')
            ->where('meta.source', 'live')
        );
        Http::assertSent(function ($request): bool {
            parse_str((string) parse_url($request->url(), PHP_URL_QUERY), $query);

            return ($query['search'] ?? null) === 'Jame';
        });
    }

    public function test_players_page_ignores_blank_search_query(): void
    {
        $response = $this->get(route('players', ['q' => '   ']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->where('meta.status', 'idle')
            ->where('meta.source', 'none')
            ->where('hasQuery', false)
            ->where('filters.q', '')
        );

        Http::assertNothingSent();
    }

    public function test_players_page_rejects_overlong_search_query(): void
    {
        $this->get(route('players', ['q' => str_repeat('a', 61)]))
            ->assertSessionHasErrors('q');

        Http::assertNothingSent();
    }

    public function test_players_page_reports_provider_failure_gracefully(): void
    {
        Http::fake([
            'https://nba.test/players*' => Http::response([], 500),
        ]);

        $response = $this->get(route('players', ['q' => 'LeBron James']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/players')
            ->has('players.data', 0)
            ->where('meta.status', 'provider_error')
            ->where('meta.source', 'unavailable')
            ->where('hasQuery', true)
        );
    }

    public function test_players_page_rejects_invalid_id(): void
    {
        $this->get(route('players', ['id' => 'not-a-number']))
            ->assertSessionHasErrors('id');

        Http::assertNothingSent();
    }

    public function test_games_page_renders_games_for_a_date(): void
    {
        $this->travelTo(Carbon::parse('2026-12-19 12:00:00'));

        Http::fake([
            'https://nba.test/games*' => Http::response([
                'errors' => [],
                'response' => [
                    [
                        'id' => 12345,
                        'date' => '2026-12-19T00:00:00.000Z',
                        'status' => ['long' => 'Finished', 'short' => 'FT'],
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
                ],
            ]),
        ]);

        $response = $this->get(route('games'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/games')
            ->where('date', '2026-12-19')
            ->has('games', 1)
            ->where('games.0.home_name', 'Boston Celtics')
            ->where('meta.source', 'live')
            ->where('meta.status', 'ok')
        );

        $cached = $this->get(route('games'));

        $cached->assertInertia(fn (Assert $page) => $page->where('meta.source', 'cache'));

        $refreshed = $this->get(route('games', ['refresh' => 1]));

        $refreshed->assertInertia(fn (Assert $page) => $page->where('meta.source', 'live'));

        Http::assertSentCount(2);
    }

    public function test_games_page_reports_unsupported_dates_gracefully(): void
    {
        Http::fake([
            'https://nba.test/games*' => Http::response([
                'errors' => ['plan' => 'This date is not available on the free plan.'],
                'response' => [],
            ]),
        ]);

        $response = $this->get(route('games', ['date' => '2022-03-09']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('nba/games')
            ->where('date', '2022-03-09')
            ->where('meta.status', 'unsupported')
            ->where('meta.source', 'unavailable')
            ->has('games', 0)
        );
    }

    public function test_games_page_rejects_invalid_date_format(): void
    {
        $this->get(route('games', ['date' => 'not-a-date']))
            ->assertSessionHasErrors('date');

        Http::assertNothingSent();
    }
}
