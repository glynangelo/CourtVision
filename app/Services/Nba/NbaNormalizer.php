<?php

namespace App\Services\Nba;

final class NbaNormalizer
{
    /**
     * @return array{
     *     id: int,
     *     name: string,
     *     nickname: string|null,
     *     code: string|null,
     *     city: string|null,
     *     logo: string|null,
     *     conference: string|null,
     *     division: string|null,
     *     all_star: bool,
     *     nba_franchise: bool
     * }|null
     */
    public static function team(mixed $team): ?array
    {
        if (! is_array($team)) {
            return null;
        }

        $id = self::integer($team['id'] ?? null);

        if ($id === null) {
            return null;
        }

        $leagues = is_array($team['leagues'] ?? null) ? $team['leagues'] : [];
        $standard = is_array($leagues['standard'] ?? null) ? $leagues['standard'] : [];

        return [
            'id' => $id,
            'name' => self::string($team['name'] ?? null) ?? 'Unknown team',
            'nickname' => self::string($team['nickname'] ?? null),
            'code' => self::string($team['code'] ?? null),
            'city' => self::string($team['city'] ?? null),
            'logo' => self::string($team['logo'] ?? null),
            'conference' => self::string($standard['conference'] ?? null),
            'division' => self::string($standard['division'] ?? null),
            'all_star' => self::boolean($team['allStar'] ?? false),
            'nba_franchise' => self::boolean($team['nbaFranchise'] ?? false),
        ];
    }

    /**
     * @return array{
     *     id: int,
     *     first_name: string,
     *     last_name: string,
     *     name: string,
     *     birth_date: string|null,
     *     birth_country: string|null,
     *     height: string|null,
     *     weight: string|null,
     *     college: string|null,
     *     affiliation: string|null,
     *     position: string|null,
     *     jersey: string|null,
     *     team_id: int|null,
     *     team_name: string|null,
     *     nba_start: int|null,
     *     nba_pro: int|null
     * }|null
     */
    public static function player(mixed $player): ?array
    {
        if (! is_array($player)) {
            return null;
        }

        $id = self::integer($player['id'] ?? null);

        if ($id === null) {
            return null;
        }

        $birth = is_array($player['birth'] ?? null) ? $player['birth'] : [];
        $height = is_array($player['height'] ?? null) ? $player['height'] : [];
        $weight = is_array($player['weight'] ?? null) ? $player['weight'] : [];
        $nba = is_array($player['nba'] ?? null) ? $player['nba'] : [];

        $firstName = self::string($player['firstname'] ?? null) ?? '';
        $lastName = self::string($player['lastname'] ?? null) ?? '';
        $name = self::string($player['name'] ?? null) ?? trim($firstName.' '.$lastName);

        if ($name === '') {
            $name = 'Unknown player';
        }

        $team = $player['team'] ?? null;
        $teamName = is_array($team)
            ? self::string($team['name'] ?? null)
            : self::string($team);

        return [
            'id' => $id,
            'first_name' => $firstName,
            'last_name' => $lastName,
            'name' => $name,
            'birth_date' => self::string($birth['date'] ?? null),
            'birth_country' => self::string($birth['country'] ?? null),
            'height' => self::formatHeight($height),
            'weight' => self::formatWeight($weight),
            'college' => self::string($player['college'] ?? null),
            'affiliation' => self::string($player['affiliation'] ?? null),
            'position' => self::string($player['position'] ?? null),
            'jersey' => self::string($player['jersey'] ?? null),
            'team_id' => self::integer($player['teamId'] ?? null),
            'team_name' => $teamName,
            'nba_start' => self::integer($nba['start'] ?? null),
            'nba_pro' => self::integer($nba['pro'] ?? null),
        ];
    }

    /**
     * @return array{
     *     id: int,
     *     date: string|null,
     *     time: string|null,
     *     stage: string|null,
     *     status_long: string|null,
     *     status_short: string|null,
     *     status_timer: string|null,
     *     arena: string|null,
     *     city: string|null,
     *     home_id: int|null,
     *     home_name: string,
     *     home_logo: string|null,
     *     home_points: int|null,
     *     visitors_id: int|null,
     *     visitors_name: string,
     *     visitors_logo: string|null,
     *     visitors_points: int|null
     * }|null
     */
    public static function game(mixed $game): ?array
    {
        if (! is_array($game)) {
            return null;
        }

        $id = self::integer($game['id'] ?? null);

        if ($id === null) {
            return null;
        }

        $status = is_array($game['status'] ?? null) ? $game['status'] : [];
        $arena = is_array($game['arena'] ?? null) ? $game['arena'] : [];
        $teams = is_array($game['teams'] ?? null) ? $game['teams'] : [];
        $home = is_array($teams['home'] ?? null) ? $teams['home'] : [];
        $visitors = is_array($teams['visitors'] ?? null) ? $teams['visitors'] : [];
        $scores = is_array($game['scores'] ?? null) ? $game['scores'] : [];
        $homeScore = is_array($scores['home'] ?? null) ? $scores['home'] : [];
        $visitorsScore = is_array($scores['visitors'] ?? null) ? $scores['visitors'] : [];

        return [
            'id' => $id,
            'date' => self::string($game['date'] ?? null),
            'time' => self::string($game['time'] ?? null),
            'stage' => self::string($game['stage'] ?? null),
            'status_long' => self::string($status['long'] ?? null),
            'status_short' => self::string($status['short'] ?? null),
            'status_timer' => self::string($status['timer'] ?? null),
            'arena' => self::string($arena['name'] ?? null),
            'city' => self::string($arena['city'] ?? null),
            'home_id' => self::integer($home['id'] ?? null),
            'home_name' => self::string($home['name'] ?? null) ?? 'Home',
            'home_logo' => self::string($home['logo'] ?? null),
            'home_points' => self::integer($homeScore['points'] ?? null),
            'visitors_id' => self::integer($visitors['id'] ?? null),
            'visitors_name' => self::string($visitors['name'] ?? null) ?? 'Visitors',
            'visitors_logo' => self::string($visitors['logo'] ?? null),
            'visitors_points' => self::integer($visitorsScore['points'] ?? null),
        ];
    }

    /**
     * Parse and aggregate one player's game-by-game statistics rows into season
     * per-game averages. Shooting percentages come from season totals rather
     * than an average of each game's percentage.
     *
     * @param  array<int, mixed>  $rows
     * @return array{
     *     player_id: int,
     *     player_name: string|null,
     *     season: int,
     *     team_id: int|null,
     *     team_name: string|null,
     *     games_played: int,
     *     minutes: float|null,
     *     ppg: float|null,
     *     rpg: float|null,
     *     apg: float|null,
     *     spg: float|null,
     *     bpg: float|null,
     *     topg: float|null,
     *     fg_pct: float|null,
     *     three_point_pct: float|null,
     *     ft_pct: float|null
     * }|null
     */
    public static function playerSeasonStats(array $rows, int $playerId, int $season): ?array
    {
        $lines = [];
        $gameIds = [];

        foreach ($rows as $row) {
            $line = self::playerGameLine($row);

            if ($line === null || $line['player_id'] === null || $line['player_id'] !== $playerId) {
                continue;
            }

            if ($line['game_id'] !== null) {
                if (isset($gameIds[$line['game_id']])) {
                    continue;
                }

                $gameIds[$line['game_id']] = true;
            }

            $lines[] = $line;
        }

        if ($lines === []) {
            return null;
        }

        $played = array_values(array_filter(
            $lines,
            fn (array $line): bool => $line['played'],
        ));

        $values = [
            'minutes' => [],
            'points' => [],
            'rebounds' => [],
            'assists' => [],
            'steals' => [],
            'blocks' => [],
            'turnovers' => [],
        ];

        $fgm = 0;
        $fga = 0;
        $fieldGoalTotals = 0;
        $tpm = 0;
        $tpa = 0;
        $threePointTotals = 0;
        $ftm = 0;
        $fta = 0;
        $freeThrowTotals = 0;

        $playerName = null;
        $teamId = null;
        $teamName = null;

        foreach ($played as $line) {
            foreach ($values as $key => $_) {
                if ($line[$key] !== null) {
                    $values[$key][] = $line[$key];
                }
            }

            if ($line['fgm'] !== null && $line['fga'] !== null) {
                $fgm += $line['fgm'];
                $fga += $line['fga'];
                $fieldGoalTotals++;
            }
            if ($line['tpm'] !== null && $line['tpa'] !== null) {
                $tpm += $line['tpm'];
                $tpa += $line['tpa'];
                $threePointTotals++;
            }
            if ($line['ftm'] !== null && $line['fta'] !== null) {
                $ftm += $line['ftm'];
                $fta += $line['fta'];
                $freeThrowTotals++;
            }

            $playerName = $line['player_name'] ?? $playerName;
            $teamId = $line['team_id'] ?? $teamId;
            $teamName = $line['team_name'] ?? $teamName;
        }

        foreach ($lines as $line) {
            $playerName ??= $line['player_name'];
            $teamId ??= $line['team_id'];
            $teamName ??= $line['team_name'];
        }

        return [
            'player_id' => $playerId,
            'player_name' => $playerName,
            'season' => $season,
            'team_id' => $teamId,
            'team_name' => $teamName,
            'games_played' => count($played),
            'minutes' => self::average($values['minutes']),
            'ppg' => self::average($values['points']),
            'rpg' => self::average($values['rebounds']),
            'apg' => self::average($values['assists']),
            'spg' => self::average($values['steals']),
            'bpg' => self::average($values['blocks']),
            'topg' => self::average($values['turnovers']),
            'fg_pct' => self::shootingPercentage($fgm, $fga, $fieldGoalTotals),
            'three_point_pct' => self::shootingPercentage($tpm, $tpa, $threePointTotals),
            'ft_pct' => self::shootingPercentage($ftm, $fta, $freeThrowTotals),
        ];
    }

    /**
     * @return array{
     *     player_id: int|null,
     *     player_name: string|null,
     *     team_id: int|null,
     *     team_name: string|null,
     *     game_id: int|null,
     *     minutes: float|null,
     *     points: int|null,
     *     rebounds: int|null,
     *     assists: int|null,
     *     steals: int|null,
     *     blocks: int|null,
     *     turnovers: int|null,
     *     fgm: int|null,
     *     fga: int|null,
     *     tpm: int|null,
     *     tpa: int|null,
     *     ftm: int|null,
     *     fta: int|null,
     *     played: bool
     * }|null
     */
    public static function playerGameLine(mixed $item): ?array
    {
        if (! is_array($item)) {
            return null;
        }

        $statKeys = [
            'min', 'points', 'totReb', 'assists', 'steals', 'blocks', 'turnovers',
            'fgm', 'fga', 'tpm', 'tpa', 'ftm', 'fta', 'offReb', 'defReb',
        ];
        $recognized = false;

        foreach ($statKeys as $key) {
            if (array_key_exists($key, $item)) {
                $recognized = true;
                break;
            }
        }

        if (! $recognized) {
            return null;
        }

        $rawPlayer = $item['player'] ?? null;
        $player = is_array($rawPlayer) ? $rawPlayer : [];
        $playerName = self::string($player['name'] ?? null);

        if ($playerName === null) {
            $firstName = self::string($player['firstname'] ?? null) ?? '';
            $lastName = self::string($player['lastname'] ?? null) ?? '';
            $combined = trim($firstName.' '.$lastName);
            $playerName = $combined !== '' ? $combined : null;
        }

        if ($playerName === null && is_string($rawPlayer)) {
            $playerName = self::string($rawPlayer);
        }

        $rawTeam = $item['team'] ?? null;
        $team = is_array($rawTeam) ? $rawTeam : [];
        $teamName = self::string($team['name'] ?? null)
            ?? (is_string($rawTeam) ? self::string($rawTeam) : null);

        $rawGame = $item['game'] ?? null;
        $game = is_array($rawGame) ? $rawGame : [];

        $minutes = self::minutes($item['min'] ?? null);
        $points = self::integer($item['points'] ?? null);
        $offReb = self::integer($item['offReb'] ?? null);
        $defReb = self::integer($item['defReb'] ?? null);
        $rebounds = self::integer($item['totReb'] ?? null);

        if ($rebounds === null && $offReb !== null && $defReb !== null) {
            $rebounds = $offReb + $defReb;
        }

        return [
            'player_id' => self::integer($player['id'] ?? null),
            'player_name' => $playerName,
            'team_id' => self::integer($team['id'] ?? null),
            'team_name' => $teamName,
            'game_id' => self::integer($game['id'] ?? null),
            'minutes' => $minutes,
            'points' => $points,
            'rebounds' => $rebounds,
            'assists' => self::integer($item['assists'] ?? null),
            'steals' => self::integer($item['steals'] ?? null),
            'blocks' => self::integer($item['blocks'] ?? null),
            'turnovers' => self::integer($item['turnovers'] ?? null),
            'fgm' => self::integer($item['fgm'] ?? null),
            'fga' => self::integer($item['fga'] ?? null),
            'tpm' => self::integer($item['tpm'] ?? null),
            'tpa' => self::integer($item['tpa'] ?? null),
            'ftm' => self::integer($item['ftm'] ?? null),
            'fta' => self::integer($item['fta'] ?? null),
            'played' => $minutes !== null ? $minutes > 0 : $points !== null,
        ];
    }

    /**
     * Normalize the summary row returned by teams/statistics. Wins, losses,
     * win percentage, and team identity are merged later from standings.
     *
     * @return array{
     *     team_id: int,
     *     team_name: string|null,
     *     season: int,
     *     games_played: int|null,
     *     wins: int|null,
     *     losses: int|null,
     *     win_pct: float|null,
     *     points_scored: int|null,
     *     points_allowed: int|null,
     *     rebounds: int|null,
     *     assists: int|null,
     *     field_goal_pct: float|null,
     *     three_point_pct: float|null
     * }|null
     */
    public static function teamStatistics(mixed $item, int $teamId, int $season): ?array
    {
        if (! is_array($item)) {
            return null;
        }

        $statKeys = [
            'games', 'points', 'totReb', 'assists', 'fgp', 'tpp', 'fgm', 'fga',
            'tpm', 'tpa', 'steals', 'blocks', 'turnovers', 'offReb', 'defReb',
            'ftm', 'fta', 'ftp', 'plusMinus',
        ];
        $recognized = false;

        foreach ($statKeys as $key) {
            if (array_key_exists($key, $item)) {
                $recognized = true;
                break;
            }
        }

        if (! $recognized) {
            return null;
        }

        $fgm = self::integer($item['fgm'] ?? null);
        $fga = self::integer($item['fga'] ?? null);
        $fieldGoalPct = self::decimal($item['fgp'] ?? null);

        if ($fieldGoalPct === null && $fgm !== null && $fga !== null && $fga > 0) {
            $fieldGoalPct = round(100 * $fgm / $fga, 1);
        }

        $tpm = self::integer($item['tpm'] ?? null);
        $tpa = self::integer($item['tpa'] ?? null);
        $threePointPct = self::decimal($item['tpp'] ?? null);

        if ($threePointPct === null && $tpm !== null && $tpa !== null && $tpa > 0) {
            $threePointPct = round(100 * $tpm / $tpa, 1);
        }

        $offReb = self::integer($item['offReb'] ?? null);
        $defReb = self::integer($item['defReb'] ?? null);
        $rebounds = self::integer($item['totReb'] ?? null);

        if ($rebounds === null && $offReb !== null && $defReb !== null) {
            $rebounds = $offReb + $defReb;
        }

        return [
            'team_id' => $teamId,
            'team_name' => null,
            'season' => $season,
            'games_played' => self::integer($item['games'] ?? null),
            'wins' => null,
            'losses' => null,
            'win_pct' => null,
            'points_scored' => self::integer($item['points'] ?? null),
            'points_allowed' => null,
            'rebounds' => $rebounds,
            'assists' => self::integer($item['assists'] ?? null),
            'field_goal_pct' => $fieldGoalPct,
            'three_point_pct' => $threePointPct,
        ];
    }

    /**
     * @param  array{
     *     team_id: int,
     *     team_name: string|null,
     *     season: int,
     *     games_played: int|null,
     *     wins: int|null,
     *     losses: int|null,
     *     win_pct: float|null,
     *     points_scored: int|null,
     *     points_allowed: int|null,
     *     rebounds: int|null,
     *     assists: int|null,
     *     field_goal_pct: float|null,
     *     three_point_pct: float|null
     * }  $stats
     * @param  array<int, mixed>  $standings
     * @return array{
     *     team_id: int,
     *     team_name: string|null,
     *     season: int,
     *     games_played: int|null,
     *     wins: int|null,
     *     losses: int|null,
     *     win_pct: float|null,
     *     points_scored: int|null,
     *     points_allowed: int|null,
     *     rebounds: int|null,
     *     assists: int|null,
     *     field_goal_pct: float|null,
     *     three_point_pct: float|null
     * }
     */
    public static function applyTeamStandings(array $stats, array $standings, int $teamId): array
    {
        $row = null;

        foreach ($standings as $item) {
            if (! is_array($item)) {
                continue;
            }

            $team = is_array($item['team'] ?? null) ? $item['team'] : [];

            if (self::integer($team['id'] ?? null) === $teamId) {
                $row = $item;
                break;
            }
        }

        if ($row === null) {
            return $stats;
        }

        $team = is_array($row['team'] ?? null) ? $row['team'] : [];

        if ($stats['team_name'] === null) {
            $stats['team_name'] = self::string($team['name'] ?? null);
        }

        $win = is_array($row['win'] ?? null) ? $row['win'] : [];
        $loss = is_array($row['loss'] ?? null) ? $row['loss'] : [];

        $stats['wins'] = self::standingTotal($win);
        $stats['losses'] = self::standingTotal($loss);

        if ($stats['wins'] !== null && $stats['losses'] !== null && ($stats['wins'] + $stats['losses']) > 0) {
            $stats['win_pct'] = round(100 * $stats['wins'] / ($stats['wins'] + $stats['losses']), 1);
        } else {
            $pct = self::decimal($win['percentage'] ?? null);

            if ($pct !== null && ($stats['wins'] !== null || $stats['losses'] !== null)) {
                $stats['win_pct'] = $pct <= 1.0 ? round($pct * 100, 1) : round($pct, 1);
            }
        }

        if ($stats['games_played'] === null && $stats['wins'] !== null && $stats['losses'] !== null) {
            $stats['games_played'] = $stats['wins'] + $stats['losses'];
        }

        return $stats;
    }

    /**
     * @param  array<mixed>  $group
     */
    private static function standingTotal(array $group): ?int
    {
        $total = self::integer($group['total'] ?? null);
        $home = self::integer($group['home'] ?? null);
        $away = self::integer($group['away'] ?? null);

        if ($home !== null && $away !== null && ($total === null || ($total === 0 && ($home + $away) > 0))) {
            return $home + $away;
        }

        return $total;
    }

    /**
     * @param  array<int, int|float>  $values
     */
    private static function average(array $values): ?float
    {
        if ($values === []) {
            return null;
        }

        return round(array_sum($values) / count($values), 1);
    }

    private static function shootingPercentage(int $made, int $attempted, int $totals): ?float
    {
        if ($totals === 0 || $attempted <= 0) {
            return null;
        }

        return round(100 * $made / $attempted, 1);
    }

    private static function minutes(mixed $value): ?float
    {
        if (is_int($value) || is_float($value)) {
            $number = (float) $value;

            return is_finite($number) && $number >= 0 ? $number : null;
        }

        if (! is_string($value)) {
            return null;
        }

        $text = trim($value);

        if ($text === '' || $text === '--' || $text === '-') {
            return null;
        }

        if (preg_match('/^(\d+):(\d{1,2})$/', $text, $matches) === 1) {
            $seconds = (int) $matches[2];

            if ($seconds >= 60) {
                return null;
            }

            return (float) $matches[1] + $seconds / 60;
        }

        if (is_numeric($text)) {
            $number = (float) $text;

            return is_finite($number) && $number >= 0 ? $number : null;
        }

        return null;
    }

    private static function decimal(mixed $value): ?float
    {
        if (is_int($value) || is_float($value)) {
            $number = (float) $value;

            return is_finite($number) ? $number : null;
        }

        if (is_string($value)) {
            $text = trim($value);

            if ($text !== '' && is_numeric($text)) {
                $number = (float) $text;

                return is_finite($number) ? $number : null;
            }
        }

        return null;
    }

    /**
     * @param  array<mixed>  $height
     */
    private static function formatHeight(array $height): ?string
    {
        $meters = self::string($height['meters'] ?? null);

        if ($meters !== null) {
            return $meters.' m';
        }

        $feet = self::string($height['feets'] ?? null);
        $inches = self::string($height['inches'] ?? null);

        if ($feet !== null) {
            return $inches !== null ? $feet."' ".$inches.'"' : $feet."'";
        }

        return null;
    }

    /**
     * @param  array<mixed>  $weight
     */
    private static function formatWeight(array $weight): ?string
    {
        $kilograms = self::string($weight['kilograms'] ?? null);

        if ($kilograms !== null) {
            return $kilograms.' kg';
        }

        $pounds = self::string($weight['pounds'] ?? null);

        return $pounds !== null ? $pounds.' lb' : null;
    }

    private static function string(mixed $value): ?string
    {
        if (is_string($value)) {
            $trimmed = trim($value);

            return $trimmed === '' ? null : $trimmed;
        }

        if (is_int($value) || is_float($value)) {
            return (string) $value;
        }

        return null;
    }

    private static function integer(mixed $value): ?int
    {
        if (is_int($value)) {
            return $value;
        }

        if (is_float($value)) {
            return (int) $value;
        }

        if (is_string($value) && is_numeric($value)) {
            return (int) $value;
        }

        return null;
    }

    private static function boolean(mixed $value): bool
    {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }
}
