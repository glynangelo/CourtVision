<?php

namespace App\Services\Nba;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;

class NbaQuotaGuard
{
    /**
     * Reserve one live provider request for the current day and minute.
     */
    public function reserve(): bool
    {
        $dailyKey = $this->dailyKey();
        $minuteKey = $this->minuteKey();

        $dailyUsed = (int) Cache::get($dailyKey, 0);
        $minuteUsed = (int) Cache::get($minuteKey, 0);

        if ($dailyUsed >= $this->dailyBudget() || $minuteUsed >= $this->perMinuteLimit()) {
            return false;
        }

        $this->increment($dailyKey, $this->secondsUntilTomorrow());
        $this->increment($minuteKey, 60);

        return true;
    }

    /**
     * @return array{used: int, budget: int, remaining: int, minute_used: int, minute_limit: int}
     */
    public function snapshot(): array
    {
        $used = (int) Cache::get($this->dailyKey(), 0);
        $budget = $this->dailyBudget();

        return [
            'used' => $used,
            'budget' => $budget,
            'remaining' => max(0, $budget - $used),
            'minute_used' => (int) Cache::get($this->minuteKey(), 0),
            'minute_limit' => $this->perMinuteLimit(),
        ];
    }

    public function reset(): void
    {
        Cache::forget($this->dailyKey());
        Cache::forget($this->minuteKey());
    }

    private function increment(string $key, int $ttl): void
    {
        if (! Cache::has($key)) {
            Cache::put($key, 0, $ttl);
        }

        Cache::increment($key);
    }

    private function dailyKey(): string
    {
        return 'nba:quota:daily:'.Carbon::now()->toDateString();
    }

    private function minuteKey(): string
    {
        return 'nba:quota:minute:'.Carbon::now()->format('YmdHi');
    }

    private function dailyBudget(): int
    {
        return max(1, (int) config('services.nba.daily_budget', 85));
    }

    private function perMinuteLimit(): int
    {
        return max(1, (int) config('services.nba.per_minute_limit', 10));
    }

    private function secondsUntilTomorrow(): int
    {
        return max(60, (int) Carbon::now()->diffInSeconds(Carbon::tomorrow()) + 60);
    }
}
