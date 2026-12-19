<?php

namespace App\Services\Nba;

final readonly class NbaDataResult
{
    /**
     * @param  array<int, array<string, mixed>>  $data
     */
    public function __construct(
        public array $data = [],
        public string $source = 'unavailable',
        public string $status = 'error',
        public ?string $message = null,
        public ?string $fetchedAt = null,
        public bool $stale = false,
    ) {}

    /**
     * @return array{
     *     data: array<int, array<string, mixed>>,
     *     meta: array{source: string, status: string, message: string|null, fetched_at: string|null, stale: bool}
     * }
     */
    public function toArray(): array
    {
        return [
            'data' => $this->data,
            'meta' => [
                'source' => $this->source,
                'status' => $this->status,
                'message' => $this->message,
                'fetched_at' => $this->fetchedAt,
                'stale' => $this->stale,
            ],
        ];
    }
}
