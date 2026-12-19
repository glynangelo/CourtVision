<?php

namespace App\Services\Nba;

final readonly class NbaApiResult
{
    /**
     * @param  array<int, mixed>  $data
     */
    public function __construct(
        public bool $ok,
        public array $data = [],
        public string $status = 'ok',
        public ?string $message = null,
        public ?int $httpStatus = null,
    ) {}

    /**
     * @param  array<int, mixed>  $data
     */
    public static function success(array $data, ?int $httpStatus = null): self
    {
        return new self(
            ok: true,
            data: $data,
            status: $data === [] ? 'empty' : 'ok',
            httpStatus: $httpStatus,
        );
    }

    public static function failure(string $status, string $message, ?int $httpStatus = null): self
    {
        return new self(
            ok: false,
            status: $status,
            message: $message,
            httpStatus: $httpStatus,
        );
    }
}
