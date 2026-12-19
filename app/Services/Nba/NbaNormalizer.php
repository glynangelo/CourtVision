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
