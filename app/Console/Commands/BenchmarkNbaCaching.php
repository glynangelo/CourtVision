<?php

namespace App\Console\Commands;

use App\Services\Nba\NbaGameService;
use App\Services\Nba\NbaPlayerService;
use App\Services\Nba\NbaQuotaGuard;
use App\Services\Nba\NbaTeamService;
use Illuminate\Console\Command;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class BenchmarkNbaCaching extends Command
{
    /**
     * @var string
     */
    protected $signature = 'courtvision:benchmark
                            {--latency=200 : Simulated provider latency in milliseconds}';

    /**
     * @var string
     */
    protected $description = 'Compare simulated live NBA provider requests with cached and server-paginated reads using an isolated in-memory cache';

    public function handle(): int
    {
        $latency = max(0, (int) $this->option('latency'));
        $originalCache = config('cache.default');
        $originalNba = config('services.nba');

        config([
            'cache.default' => 'array',
            'services.nba.key' => 'benchmark-key',
            'services.nba.url' => 'https://benchmark.nba.test',
            'services.nba.timeout' => 5,
            'services.nba.daily_budget' => 85,
            'services.nba.per_minute_limit' => 10,
        ]);

        Cache::setDefaultDriver('array');
        Cache::flush();

        $teamsPayload = $this->teamsPayload();
        $playersPayload = $this->playersPayload();
        $gamesPayload = $this->gamesPayload();

        Http::fake(function (Request $request) use ($latency, $teamsPayload, $playersPayload, $gamesPayload) {
            if ($latency > 0) {
                usleep($latency * 1000);
            }

            $path = parse_url($request->url(), PHP_URL_PATH) ?: '';

            return match ($path) {
                '/teams' => Http::response(['errors' => [], 'response' => $teamsPayload]),
                '/players' => Http::response(['errors' => [], 'response' => $playersPayload]),
                '/games' => Http::response(['errors' => [], 'response' => $gamesPayload]),
                default => Http::response(['errors' => ['not found']], 404),
            };
        });

        try {
            $teamsService = app(NbaTeamService::class);
            $playersService = app(NbaPlayerService::class);
            $gamesService = app(NbaGameService::class);

            $teamsLive = $this->measure(fn () => $teamsService->all());
            $teamsCached = $this->measure(fn () => $teamsService->all());

            $teamsPage = $this->measure(function () use ($teamsLive) {
                $filtered = array_values(array_filter(
                    $teamsLive['result']->data,
                    fn (array $team): bool => str_contains(
                        mb_strtolower(implode(' ', [
                            (string) ($team['name'] ?? ''),
                            (string) ($team['city'] ?? ''),
                            (string) ($team['code'] ?? ''),
                        ])),
                        'team',
                    ),
                ));

                return [
                    'matching' => count($filtered),
                    'page_rows' => array_slice($filtered, 0, 12),
                ];
            });

            $playerLive = $this->measure(fn () => $playersService->search('Benchmark Player'));
            $playerCached = $this->measure(fn () => $playersService->search('Benchmark Player'));

            $date = now()->toDateString();
            $gamesLive = $this->measure(fn () => $gamesService->forDate($date));
            $gamesCached = $this->measure(fn () => $gamesService->forDate($date));

            $quota = app(NbaQuotaGuard::class)->snapshot();

            $this->info(sprintf(
                'CourtVision NBA caching benchmark (isolated in-memory cache, simulated provider latency %d ms)',
                $latency,
            ));
            $this->newLine();

            $this->table(
                ['Scenario', 'Source', 'Time (ms)', 'Rows', 'Notes'],
                [
                    [
                        'Teams: first load (simulated live)',
                        $teamsLive['result']->source,
                        number_format($teamsLive['ms'], 2),
                        count($teamsLive['result']->data),
                        'Includes one simulated HTTP request and NBA-franchise filtering',
                    ],
                    [
                        'Teams: repeat load (cached)',
                        $teamsCached['result']->source,
                        number_format($teamsCached['ms'], 2),
                        count($teamsCached['result']->data),
                        'No HTTP request; served from cache for up to 24 hours',
                    ],
                    [
                        'Teams: server-side search + page slice (cached)',
                        $teamsCached['result']->source,
                        number_format($teamsPage['ms'], 2),
                        count($teamsPage['result']['page_rows']),
                        sprintf(
                            'Filtered %d cached teams, returned %d rows for page 1 with no extra provider call',
                            $teamsPage['result']['matching'],
                            count($teamsPage['result']['page_rows']),
                        ),
                    ],
                    [
                        'Player search: first load (simulated live)',
                        $playerLive['result']->source,
                        number_format($playerLive['ms'], 2),
                        count($playerLive['result']->data),
                        'Includes one simulated HTTP request',
                    ],
                    [
                        'Player search: repeat load (cached)',
                        $playerCached['result']->source,
                        number_format($playerCached['ms'], 2),
                        count($playerCached['result']->data),
                        'No HTTP request; profiles cached for up to 24 hours',
                    ],
                    [
                        'Games: first load (simulated live)',
                        $gamesLive['result']->source,
                        number_format($gamesLive['ms'], 2),
                        count($gamesLive['result']->data),
                        'Includes one simulated HTTP request for today',
                    ],
                    [
                        'Games: repeat load (cached)',
                        $gamesCached['result']->source,
                        number_format($gamesCached['ms'], 2),
                        count($gamesCached['result']->data),
                        'No HTTP request; current-day games cached for 5 minutes',
                    ],
                ],
            );

            $this->newLine();
            $this->line(sprintf(
                'Internal quota guard after benchmark: %d/%d daily requests used, %d remaining (expected 3 simulated live requests).',
                $quota['used'],
                $quota['budget'],
                $quota['remaining'],
            ));
            $this->line('The development cache store was never used; all benchmark data stayed in the array store.');

            return self::SUCCESS;
        } finally {
            config(['cache.default' => $originalCache, 'services.nba' => $originalNba]);
            Cache::setDefaultDriver($originalCache);
        }
    }

    /**
     * @return array{ms: float, result: mixed}
     */
    private function measure(callable $callback): array
    {
        $start = hrtime(true);
        $result = $callback();
        $elapsed = (hrtime(true) - $start) / 1_000_000;

        return [
            'ms' => round($elapsed, 3),
            'result' => $result,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function teamsPayload(): array
    {
        $teams = [];

        for ($i = 1; $i <= 30; $i++) {
            $city = match (true) {
                $i % 3 === 0 => 'Los Angeles',
                $i % 2 === 0 => 'Boston',
                default => 'Chicago',
            };

            $teams[] = [
                'id' => $i,
                'name' => sprintf('%s Team %02d', $city, $i),
                'nickname' => sprintf('Team %02d', $i),
                'code' => sprintf('T%02d', $i),
                'city' => $city,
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

        $teams[] = [
            'id' => 999,
            'name' => 'Exhibition All-Stars',
            'code' => 'EXH',
            'allStar' => true,
            'nbaFranchise' => false,
        ];

        return $teams;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function playersPayload(): array
    {
        $players = [];

        for ($i = 1; $i <= 12; $i++) {
            $players[] = [
                'id' => 500 + $i,
                'firstname' => 'Benchmark',
                'lastname' => sprintf('Player %02d', $i),
                'birth' => ['date' => '1998-01-01', 'country' => 'USA'],
                'height' => ['meters' => '1.98'],
                'weight' => ['kilograms' => '95'],
                'position' => 'Guard',
                'jersey' => (string) $i,
                'teamId' => $i,
                'nba' => ['start' => 2020, 'pro' => 5],
            ];
        }

        return $players;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function gamesPayload(): array
    {
        $games = [];

        for ($i = 1; $i <= 4; $i++) {
            $games[] = [
                'id' => 9000 + $i,
                'date' => now()->startOfDay()->toIso8601String(),
                'time' => '7:30 PM',
                'stage' => 'Regular Season',
                'status' => ['long' => 'Scheduled', 'short' => 'NS'],
                'arena' => ['name' => 'Benchmark Arena', 'city' => 'Boston'],
                'teams' => [
                    'visitors' => ['id' => $i, 'name' => 'Visitors '.$i, 'logo' => null],
                    'home' => ['id' => $i + 1, 'name' => 'Home '.$i, 'logo' => null],
                ],
                'scores' => [
                    'visitors' => ['points' => null],
                    'home' => ['points' => null],
                ],
            ];
        }

        return $games;
    }
}
