<?php

namespace App\Services\Nba;

use Illuminate\Support\Carbon;

final class NbaSeason
{
    public const FIRST = 2015;

    public static function current(): int
    {
        $now = Carbon::now();

        return $now->month >= 10 ? $now->year : $now->year - 1;
    }

    /**
     * @return array<int, int>
     */
    public static function options(): array
    {
        return range(self::current(), self::FIRST);
    }
}
