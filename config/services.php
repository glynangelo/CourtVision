<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'nba' => [
        'key' => env('NBA_API_KEY'),
        'url' => env('NBA_API_URL', 'https://v2.nba.api-sports.io'),
        'timeout' => (int) env('NBA_API_TIMEOUT', 10),
        'daily_budget' => (int) env('NBA_API_DAILY_BUDGET', 85),
        'per_minute_limit' => (int) env('NBA_API_PER_MINUTE_LIMIT', 10),
        'cache_ttl' => [
            'teams' => (int) env('NBA_CACHE_TTL_TEAMS', 86400),
            'player' => (int) env('NBA_CACHE_TTL_PLAYER', 86400),
            'games_current' => (int) env('NBA_CACHE_TTL_GAMES_CURRENT', 300),
            'games_historical' => (int) env('NBA_CACHE_TTL_GAMES_HISTORICAL', 604800),
            'statistics' => (int) env('NBA_CACHE_TTL_STATISTICS', 86400),
        ],
    ],

];
