<?php

namespace App\Http\Controllers\Nba;

use App\Http\Controllers\Controller;
use App\Services\Nba\NbaDataResult;
use App\Services\Nba\NbaQuotaGuard;

abstract class NbaController extends Controller
{
    /**
     * @return array{
     *     source: string,
     *     status: string,
     *     message: string|null,
     *     fetched_at: string|null,
     *     stale: bool,
     *     quota: array{used: int, budget: int, remaining: int, minute_used: int, minute_limit: int}
     * }
     */
    protected function meta(NbaDataResult $result): array
    {
        return [
            ...$result->toArray()['meta'],
            'quota' => app(NbaQuotaGuard::class)->snapshot(),
        ];
    }
}
