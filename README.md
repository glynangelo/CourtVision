# CourtVision

**CourtVision** is a Laravel, Inertia, and React web application for exploring NBA teams, players, games, and season statistics through a guided five-chapter public narrative. It also provides an authenticated, private workspace where verified users can create and manage their own basketball analyses.

The project uses the API-Sports API-NBA service as its external data source. All provider requests are made server-side through Laravel services, normalized before reaching React, protected by an internal request budget, and cached with stale-data fallback. Values that the provider does not supply are shown as **Not provided** rather than estimated.

> **Project context:** CourtVision was built as an academic web application project. Course, instructor, and contributor details should be completed before submission (see [Contributors](#15-contributors)).

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Main Features](#2-main-features)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture and Data Flow](#4-system-architecture-and-data-flow)
5. [Player and Team Statistics Processing](#5-player-and-team-statistics-processing)
6. [NBA API Integration and Caching](#6-nba-api-integration-and-caching)
7. [Installation Requirements](#7-installation-requirements)
8. [Step-by-Step Installation and Environment Configuration](#8-step-by-step-installation-and-environment-configuration)
9. [Database Setup and Migration Instructions](#9-database-setup-and-migration-instructions)
10. [Development Server Instructions](#10-development-server-instructions)
11. [Testing and Code-Quality Commands](#11-testing-and-code-quality-commands)
12. [Project Directory Structure](#12-project-directory-structure)
13. [Important Backend and Frontend Files](#13-important-backend-and-frontend-files)
14. [Data Source and API Limitations](#14-data-source-and-api-limitations)
15. [Contributors](#15-contributors)

---

## 1. Project Overview

CourtVision presents NBA data as a narrative guide rather than a predictive or ranking system:

- **Opening** introduces the central question and the five-chapter route.
- **Teams** explores franchise identity and conference/division structure, plus optional team season statistics.
- **Players** supports player lookup by name or provider ID, profile review, and optional player season statistics.
- **Games** shows dated matchups, status, venue, and scores when the provider returns them.
- **Conclusion** brings the layers together and explains what the data can and cannot show.

The public chapters are readable without an account. Authenticated and email-verified users get access to **My Analyses**, a private CRUD workspace for notes categorized as Game Analysis, Team Analysis, Player Analysis, League Trends, or Other.

The application is intentionally evidence-based: missing fields remain missing, unavailable statistics are labeled, provider errors surface clearly, and the interface does not fabricate standings, points allowed, rankings, charts, or other unsupported values.

---

## 2. Main Features

### Public NBA Narrative and Data Explorer

- **Five public Inertia pages** at `/`, `/teams`, `/players`, `/games`, and `/conclusion`.
- **Responsive narrative layout** with desktop and mobile navigation, dark/light/system appearance handling, skip-to-content link, progress announcements, and accessible form labels.
- **Team directory** sourced from the provider's `/teams` endpoint:
  - Keeps NBA franchises (`nbaFranchise` true) and sorts them by name.
  - Displays franchise identity and league placement fields returned by the provider.
  - Supports server-side filtering by search text (name, nickname, city, or code), conference, and division.
  - Paginates results server-side at 12 teams per page.
- **Team season statistics**:
  - Loads only when a team is selected.
  - Supports seasons from 2015 to the current NBA season start year.
  - Shows games played, wins, losses, win percentage, points scored, points allowed, rebounds, assists, field-goal percentage, and three-point percentage.
  - Clearly shows **Not provided** for unavailable fields, including points allowed.
- **Player lookup**:
  - Search by player name or direct lookup by provider player ID (ID takes precedence when both are supplied).
  - For multi-word names, queries the provider with one name token (normally a token of at least three characters, preferring the surname) and requires all original search words locally.
  - Displays normalized profile fields and marks missing values as unavailable.
  - Paginates player results server-side at 9 profiles per page.
- **Player season statistics**:
  - Loads with a player profile lookup or from a search result link.
  - Shows games played, minutes per game, points, rebounds, assists, steals, blocks, turnovers, field-goal percentage, three-point percentage, and free-throw percentage.
  - Uses per-game rows from the provider and computes season shooting percentages from made/attempted totals.
- **Games by date**:
  - Defaults to today's date and supports date selection.
  - Shows matchup, status, venue, and scores when available.
  - Reports provider-unsupported dates clearly instead of guessing results.
- **Freshness and quota visibility**:
  - Status banners identify live data, cached/recently updated data, stale fallback data, unavailable data, and unloaded sections.
  - Displays the latest fetch timestamp and disables refresh controls when the internal request budget has no remaining capacity.
  - Refresh buttons refresh only the corresponding resource where supported (`refresh` for directory/profile/game data, `stats_refresh` for statistics).
  - Pending-request guards prevent duplicate submissions while a request is in flight.

### Authentication and Account Features

Laravel Fortify and Laravel Passkeys provide routes and UI for:

- Registration and login.
- Password reset and password confirmation.
- Email verification (the `User` model implements `MustVerifyEmail`).
- Two-factor authentication with confirmation and recovery codes.
- Passkey authentication and management.
- Profile, password/security, and appearance settings.

### Private Analysis Workspace

Authenticated and verified users can manage analyses owned by their account:

- **Create, view, edit, and delete** analyses with a title (max 120 characters), category, and body.
- **Categories:** Game Analysis, Team Analysis, Player Analysis, League Trends, Other.
- **Search and filter** the analysis list by text, category, and sort order (`newest`, `oldest`, `title`).
- **Pagination** at 9 analyses per page.
- **Authorization:** `AnalysisPolicy` restricts viewing, updating, and deleting analyses to their owner.
- **Summary counts** of total analyses and distinct categories used.

### Additional Command

- `php artisan courtvision:benchmark` runs a simulated caching benchmark using an isolated in-memory cache and fake HTTP responses. It does not call the live provider or touch the development cache store.

---

## 3. Technology Stack

Versions below are verified from `composer.json`, `composer.lock`, `package.json`, `package-lock.json`, and `.github/workflows/tests.yml`.

### Backend

| Technology | Declared requirement | Locked version |
| --- | --- | --- |
| PHP | `^8.3` | Current local runtime verified: PHP 8.5.13; CI uses PHP 8.5 |
| Laravel Framework | `^13.17` | `v13.48.0` |
| Inertia Laravel | `^3.0` | `v3.8.0` |
| Laravel Fortify | `^1.45.0` | `v1.45.0` |
| Laravel Wayfinder | `^0.1.14` | `v0.1.23` |
| Laravel Chisel | `^0.1.0` | `v0.1.1` |
| PHPUnit | `^12.5.23` | `12.5.50` |
| Larastan | `^3.9` | `v3.16.0` |
| Laravel Pint | `^1.27` | `v1.33.0` |

PHP static analysis is configured in `phpstan.neon` using Larastan at level 7 across `app/`, `bootstrap/app.php`, `config/`, `database/`, and `routes/`.

### Frontend

| Technology | Declared requirement | Locked version |
| --- | --- | --- |
| React / React DOM | `^19.2.0` | `19.3.1` |
| Inertia React | `^3.0.0` | `3.12.0` |
| Inertia Vite plugin | `^3.0.0` | `3.12.0` |
| TypeScript | `^5.7.2` | `5.9.3` |
| Tailwind CSS | `^4.0.0` (`@tailwindcss/vite ^4.1.11`) | `4.3.5` |
| Vite Plus | `1.8.0` | `1.8.0` |
| Vite core (via override) | `npm:@voidzero-dev/vite-plus-core@8.3.8001` | `8.3.8001` |
| Laravel Vite Plugin Wayfinder | `^0.1.3` | `0.1.11` |
| lucide-react | `^0.475.0` | `0.475.0` |

The UI also uses Radix UI primitives, `class-variance-authority`, `clsx`, `tailwind-merge`, `sonner`, and `input-otp`. Frontend scripts use the `vp` command from Vite Plus. Current local runtime verified during README preparation: Node.js `v26.14.0`, npm `11.21.3`; CI uses Node 26.

### Database, Cache, and Tooling

- **Database:** PostgreSQL (`DB_CONNECTION=pgsql` in `.env.example`; CI uses `postgres:17`).
- **Default application cache store:** `database` (`CACHE_STORE=database` in `.env.example`), backed by the `cache` and `cache_locks` tables.
- **Testing cache:** `array` (`phpunit.xml` forces `CACHE_STORE=array`).
- **Session and queue defaults in `.env.example`:** database session and database queue connections.
- **Formatting/linting:** Laravel Pint for PHP; Vite Plus `vp check` for frontend formatting and type-aware linting; `tsc --noEmit` for TypeScript checking.
- **CI workflow:** `.github/workflows/tests.yml` provisions PostgreSQL 17, runs `composer setup`, creates the `110_FINAL_test` database, and runs `composer ci:check`.

---

## 4. System Architecture and Data Flow

CourtVision follows the existing Laravel and Inertia request flow:

```text
Browser (React page / Inertia visit)
        │
        ▼
Laravel route (routes/web.php or routes/settings.php)
        │
        ▼
Controller (Nba\TeamController, Nba\PlayerController, Nba\GameController)
        │  validates query parameters
        ▼
NBA service (NbaTeamService, NbaPlayerService, NbaGameService)
        │
        ├──► NbaCache (fresh and stale cache entries)
        │
        ├──► NbaApiClient ──► API-Sports API-NBA (server-side only)
        │       │
        │       ├──► NbaQuotaGuard (daily + per-minute budget)
        │       └──► returns NbaApiResult
        │
        ├──► NbaNormalizer (normalizes API rows and aggregates statistics)
        └──► returns NbaDataResult (data + source/status/message/timestamp/stale)
        │
        ▼
Controller builds Inertia props (records, filters, seasons, statistics, meta)
        │
        ▼
React page and shared components render typed props
```

Key architectural rules:

1. **No direct provider calls from React.** The browser only communicates with Laravel routes through Inertia.
2. **The API key stays server-side.** `NbaApiClient` reads `services.nba.key` and sends the key in the `x-apisports-key` request header. It is never exposed through `VITE_*` variables or client props.
3. **Normalization happens before rendering.** `NbaNormalizer` converts provider payloads into explicit, predictable array shapes; React consumes typed TypeScript contracts in `resources/js/types/nba.ts`.
4. **Metadata travels with data.** Controllers attach `meta` (and `statsMeta` for statistics) containing:
   - `source`: `live`, `cache`, `stale`, `unavailable`, or `none`
   - `status`: `ok`, `empty`, `idle`, `stale`, `unsupported`, `budget_exhausted`, `not_configured`, `rate_limited`, `unauthorized`, `provider_error`, or `invalid_response`
   - `message`, `fetched_at`, `stale`, and the current quota snapshot
5. **Existing data is preserved on refresh failures.** If a refresh fails and a previous successful response exists, the service returns it with `source: stale`, `status: stale`, and `stale: true`.
6. **Authenticated features use Laravel's normal stack.** Analysis routes are protected by `auth` and `verified` middleware; requests are validated by form requests and authorized by `AnalysisPolicy`; data is stored in PostgreSQL through Eloquent.

---

## 5. Player and Team Statistics Processing

Both statistics features use validated `season` query parameters. Valid seasons are integers from `NbaSeason::FIRST` (`2015`) through `NbaSeason::current()`. The current season start year is computed as the current calendar year when the month is October or later, otherwise the previous year. The UI formats seasons as `2024–25` and shows the selected season explicitly next to the selector.

### 5.1 Player Season Statistics

Provider call:

```text
GET /players/statistics?id={playerId}&season={season}
```

Normalization and aggregation in `NbaNormalizer::playerSeasonStats()`:

1. **Row recognition:** A row is processed only if it contains at least one recognized statistics key such as `min`, `points`, `totReb`, `assists`, `steals`, `blocks`, `turnovers`, `fgm`, `fga`, `tpm`, `tpa`, `ftm`, `fta`, `offReb`, or `defReb`.
2. **Player identity validation:** The nested `player.id` must be present and must equal the requested player ID. Rows with a missing or mismatched nested player ID are ignored.
3. **Duplicate-game protection:** The nested `game.id` is normalized. Once a valid row for a non-null game ID is accepted, later rows with the same game ID are skipped so the same game is not counted twice. Rows without a game ID are not deduplicated by game ID.
4. **Games played:** Each accepted row gets a `played` flag:
   - If parsed minutes are available, the row counts as played when minutes are greater than zero.
   - If minutes are missing, the row counts as played when points are present.
   - `games_played` is the number of accepted rows marked as played.
5. **Minutes parsing:** Accepts numbers, numeric strings, and `MM:SS` strings where seconds are below 60. Values such as `--`, `-`, blank strings, invalid strings, negative values, or invalid seconds become `null`.
6. **Per-game averages:** Across played rows, the normalizer averages each available value independently:
   - minutes, points, rebounds, assists, steals, blocks, and turnovers.
   - Rebounds use `totReb` when present; otherwise `offReb + defReb` is used when both are available.
   - Missing metric values are skipped rather than treated as zero. Legitimate zero values are retained in the average.
   - Averages are rounded to one decimal place; metrics with no available values remain `null`.
7. **Shooting percentages:** Percentages are calculated from season totals, not by averaging game percentages:
   - Field goal percentage uses `fgm / fga`.
   - Three-point percentage uses `tpm / tpa`.
   - Free-throw percentage uses `ftm / fta`.
   - A made/attempted pair is accumulated only when both values exist on a row. The percentage is `round(100 * made / attempted, 1)` when at least one pair exists and attempts are greater than zero; otherwise it is `null`.
8. **Result handling:**
   - An empty provider response is cached as an `empty` result.
   - If rows are returned but no valid rows remain after identity filtering, the result is `invalid_response` (or stale fallback if available).
   - Successful statistics are cached as one normalized record.

### 5.2 Team Season Statistics

Provider calls:

```text
GET /teams/statistics?id={teamId}&season={season}
GET /standings?league=standard&season={season}&team={teamId}
```

Normalization and merge in `NbaNormalizer::teamStatistics()` and `applyTeamStandings()`:

1. **Team summary normalization:**
   - `games` → `games_played`
   - `points` → `points_scored`
   - `totReb` → `rebounds`; if absent, `offReb + defReb` is used when both exist
   - `assists` → `assists`
   - `fgp` → `field_goal_pct`; if absent, calculated from `fgm / fga` when both exist and attempts are greater than zero
   - `tpp` → `three_point_pct`; if absent, calculated from `tpm / tpa` when both exist and attempts are greater than zero
   - `points_allowed` is always `null` because `/teams/statistics` does not return a points-allowed field in the verified response contract. It is not estimated from `plusMinus` or any other field.
2. **Standings lookup:** The standings response is searched for a row whose nested `team.id` matches the requested team ID.
3. **Wins and losses:** `standingTotal` uses `win.total` or `loss.total` when meaningful. If `home` and `away` values are both present and `total` is missing or zero while the home+away sum is positive, the home and away values are summed.
4. **Win percentage:**
   - When both wins and losses are available and wins + losses is greater than zero, the normalizer calculates `round(100 * wins / (wins + losses), 1)`.
   - Otherwise, if a record value exists, it falls back to the standings `win.percentage`, scaling values at or below `1.0` by 100.
5. **Games played fallback:** If the team summary did not provide `games_played` but wins and losses are both available, `games_played` is set to `wins + losses`.
6. **Identity:** The team name is filled from the matching standings row when not already known.
7. **Partial standings behavior:**
   - If the team summary succeeds but standings are unavailable or contain no matching row, CourtVision still returns the available team summary with `wins`, `losses`, and `win_pct` set to `null` and an explanatory status message.
   - Without an existing stale fallback, that partial result is cached to avoid repeated provider calls.
   - If standings fail during a refresh and a previous successful cached/stale result exists, the existing stale-fallback policy returns the previous result.
8. **Result handling:** Empty `/teams/statistics` responses are cached as `empty`; malformed statistic rows produce `invalid_response` (or stale fallback when available).

---

## 6. NBA API Integration and Caching

### API Configuration

`config/services.php` reads the API-Sports configuration from these environment variables:

| Variable | Purpose | Default in code |
| --- | --- | --- |
| `NBA_API_KEY` | Server-side API-Sports key | none; missing key blocks requests as `not_configured` |
| `NBA_API_URL` | Provider base URL | `https://v2.nba.api-sports.io` |
| `NBA_API_TIMEOUT` | HTTP timeout in seconds (minimum 1) | `10` |
| `NBA_API_DAILY_BUDGET` | Internal daily request budget | `85` |
| `NBA_API_PER_MINUTE_LIMIT` | Internal per-minute request limit | `10` |
| `NBA_CACHE_TTL_TEAMS` | Team directory cache TTL (seconds) | `86400` |
| `NBA_CACHE_TTL_PLAYER` | Player profile/search cache TTL (seconds) | `86400` |
| `NBA_CACHE_TTL_GAMES_CURRENT` | Current-day games cache TTL (seconds) | `300` |
| `NBA_CACHE_TTL_GAMES_HISTORICAL` | Historical games cache TTL (seconds) | `604800` |
| `NBA_CACHE_TTL_STATISTICS` | Player and team statistics cache TTL (seconds) | `86400` |

The first five variables appear in `.env.example`. The cache TTL variables are optional overrides supported by `config/services.php`; if omitted, the defaults above apply. TTLs are enforced with a minimum of 60 seconds in the services.

### Provider Endpoints Used

| Feature | Endpoint | Parameters |
| --- | --- | --- |
| Team directory | `/teams` | none |
| Player search | `/players` | `search={term}` |
| Player profile lookup | `/players` | `id={playerId}` |
| Player season statistics | `/players/statistics` | `id={playerId}`, `season={season}` |
| Team season statistics | `/teams/statistics` | `id={teamId}`, `season={season}` |
| Team standings record | `/standings` | `league=standard`, `season={season}`, `team={teamId}` |
| Games by date | `/games` | `date=YYYY-MM-DD` |

### Request Protection and Error Classification

`NbaApiClient` handles provider communication and quota checks:

- Missing/blank `NBA_API_KEY` returns `not_configured` without sending HTTP traffic.
- `NbaQuotaGuard` reserves capacity before the HTTP request against both a daily and a per-minute counter stored in Laravel's cache. If either limit is reached, the request returns `budget_exhausted` and cached data remains available.
- The API key is sent only in the server-side `x-apisports-key` header.
- HTTP `401`/`403` → `unauthorized`
- HTTP `429` → `rate_limited`
- HTTP `5xx` → `provider_error`
- Other non-success HTTP statuses → `provider_error`
- Non-JSON/array payload or missing `response` list → `invalid_response`
- Provider `errors` payloads are classified by keywords into `unauthorized`, `rate_limited`, `unsupported` (plan/subscription/date/season messages), or `provider_error`.
- Connections that cannot be made → `provider_error`.

### Caching and Stale Fallback

`NbaCache` writes two cache entries for each successful payload:

1. A **fresh entry** under the resource key for its configured TTL.
2. A **stale backup entry** under `{key}:stale` for `max(fresh TTL, 2,592,000 seconds)` (at least 30 days).

Cache keys include the identifiers and season where relevant:

| Resource | Cache key pattern |
| --- | --- |
| Team directory | `nba:teams:v1` |
| Player profile by ID | `nba:player:{playerId}` |
| Player search | `nba:players:search:{md5(lowercase trimmed query)}` |
| Player season statistics | `nba:players:statistics:{playerId}:season:{season}:v1` |
| Team season statistics (summary + standings) | `nba:teams:statistics:{teamId}:season:{season}:v1` |
| Games by date | `nba:games:{date}:v1` |

Behavior:

- A non-refresh request returns a fresh cached entry immediately without another provider call.
- A refresh bypasses the fresh entry and requests new data.
- If a refresh, provider failure, or malformed response occurs and a previous successful entry exists, the service returns the backup/previous entry as `source: stale` with `stale: true`.
- Empty player-statistics and team-statistics responses are cached as `empty`. Partial team statistics without standings are cached. Empty game-date lists are cached. Empty search/directory results are reported as `empty` without replacing a valid cached list.
- Game cache TTL is shorter for today/future dates (`NBA_CACHE_TTL_GAMES_CURRENT`) and longer for dates before today (`NBA_CACHE_TTL_GAMES_HISTORICAL`).
- Search behavior for full names: `NbaPlayerService` picks one provider search token (preferring a token of at least three characters from the end of the query) and locally filters returned player names so every word from the original query must appear.

---

## 7. Installation Requirements

Before installing, ensure the development machine has:

- **PHP 8.3 or newer** with required Laravel extensions, including `pdo_pgsql`/`pgsql` for PostgreSQL.
- **Composer** (Composer 2 is used by the project's CI workflow).
- **Node.js and npm**. CI uses Node 26; current local verification used Node 26.14.0 and npm 11.21.3. No `engines` field is declared in `package.json`.
- **PostgreSQL** server and client tools. The project's CI uses PostgreSQL 17, and `.env.example` is configured for `pgsql`.
- Git (to clone the repository).
- An API-Sports API-NBA key for live data. The application runs without a key but reports the provider as not configured until `NBA_API_KEY` is set.

No packages were installed or changed while preparing this README. Use the commands below in your own environment.

---

## 8. Step-by-Step Installation and Environment Configuration

### Step 1 — Get the project

Clone the repository, or open an existing checkout in the project root.

```bash
git clone <repository-url> CourtVision
cd CourtVision
```

### Step 2 — Install PHP dependencies

```bash
composer install
```

### Step 3 — Create the environment file and application key

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Then generate the Laravel application key:

```bash
php artisan key:generate
```

### Step 4 — Create and configure the database

Create a PostgreSQL database (the example configuration uses `110_FINAL`) and update the `DB_*` values in `.env` if your local PostgreSQL user, password, port, or database name differs.

Example SQL:

```sql
CREATE DATABASE "110_FINAL";
```

Default database keys in `.env.example` (safe local defaults; update as needed):

```dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=110_FINAL
DB_USERNAME=postgres
DB_PASSWORD=
```

### Step 5 — Configure the NBA API settings

Add the server-side API-Sports key to `.env`:

```dotenv
NBA_API_KEY=your_api_sports_key_here
NBA_API_URL=https://v2.nba.api-sports.io
NBA_API_TIMEOUT=10
NBA_API_DAILY_BUDGET=85
NBA_API_PER_MINUTE_LIMIT=10
```

Optional cache TTL overrides (seconds) recognized by `config/services.php`:

```dotenv
NBA_CACHE_TTL_TEAMS=86400
NBA_CACHE_TTL_PLAYER=86400
NBA_CACHE_TTL_GAMES_CURRENT=300
NBA_CACHE_TTL_GAMES_HISTORICAL=604800
NBA_CACHE_TTL_STATISTICS=86400
```

Important:

- Never commit `.env` or expose `NBA_API_KEY` in source control, screenshots, logs, or client-side code.
- Do not prefix the key with `VITE_`. It must remain server-side.
- For local email flows (verification/reset), `.env.example` expects SMTP on `127.0.0.1:1025` with a Mailpit web UI noted at `http://127.0.0.1:8025`; adjust mail settings if needed.

### Step 6 — Run database migrations

```bash
php artisan migrate
```

### Step 7 — Install frontend dependencies and build assets

```bash
npm install
npm run build
```

### Automated setup alternative

`composer.json` defines a `setup` script that runs Composer install, copies `.env.example` to `.env` if `.env` is missing, generates the application key, runs `php artisan migrate --force`, installs npm dependencies, and runs the frontend build:

```bash
composer setup
```

Review database credentials and NBA API settings in `.env` before relying on the automated setup.

---

## 9. Database Setup and Migration Instructions

CourtVision uses PostgreSQL. The migrations in `database/migrations/` create or modify:

- `users`, `password_reset_tokens`, and `sessions`.
- `cache` and `cache_locks` (used by the default database cache store, including NBA data, quota counters, and cache locks).
- `jobs`, `job_batches`, and `failed_jobs` (queue infrastructure).
- `passkeys` (WebAuthn passkey credentials linked to users).
- Two-factor authentication columns on `users` (`two_factor_secret`, `two_factor_recovery_codes`, `two_factor_confirmed_at`).
- `analyses` (user-owned analysis records with `user_id`, `title`, `category`, `body`, and timestamps, plus indexes on `user_id`/`created_at` and `user_id`/`category`).

Run migrations with:

```bash
php artisan migrate
```

Optional local seeding:

`database/seeders/DatabaseSeeder.php` currently creates a single development user (`Test User`, `test@example.com`). You can run it if desired:

```bash
php artisan db:seed
```

For tests, `phpunit.xml` forces the PostgreSQL test database name `110_FINAL_test` (`DB_DATABASE=110_FINAL_test`) with host `127.0.0.1` and port `5432`. Create that database before running the full test suite if it does not already exist. The CI workflow creates it automatically with:

```bash
psql -h 127.0.0.1 -U postgres -d postgres -c 'CREATE DATABASE "110_FINAL_test";'
```

Adjust the command for your local PostgreSQL credentials.

---

## 10. Development Server Instructions

### Option A — Run Laravel and Vite in separate terminals

Terminal 1 (Laravel application server):

```bash
php artisan serve
```

Laravel serves the app at `http://127.0.0.1:8000` by default (the `.env.example` `APP_URL` is `http://localhost:8000`).

Terminal 2 (Vite frontend development server):

```bash
npm run dev
```

Open the application URL in your browser. Vite handles frontend hot updates while Laravel serves Inertia responses and API-backed pages.

### Option B — Composer dev command

`composer.json` also provides a `dev` script that disables the Composer process timeout and runs Laravel's `php artisan dev` process runner:

```bash
composer dev
```

You can inspect available dev process controls with `php artisan dev --help`.

### Production-style asset build

```bash
npm run build
```

Other available frontend scripts:

```bash
npm run check       # vp check: formatting and type-aware lint checks
npm run check:fix   # vp check --fix: apply automatic formatting/lint fixes
npm run types:check # tsc --noEmit
npm run build:ssr   # vp build && vp build --ssr
```

---

## 11. Testing and Code-Quality Commands

### Test Environment Notes

- `phpunit.xml` configures two suites: `tests/Unit` and `tests/Feature`.
- Tests are forced to use PostgreSQL database `110_FINAL_test`, `CACHE_STORE=array`, `SESSION_DRIVER=array`, `QUEUE_CONNECTION=sync`, and `NBA_API_URL=https://nba.test` with an empty `NBA_API_KEY`.
- `tests/TestCase.php` calls `Http::preventStrayRequests()`, so unexpected outgoing HTTP requests fail tests.
- NBA tests use mocked `Http::fake()` responses and assert request parameters, caching, quota behavior, stale fallback, and Inertia page props without sending live API requests.
- The full test suite exercises authentication, settings, analyses, dashboard, public pages, and NBA services/pages.

### Commands

Run all Laravel tests:

```bash
php artisan test
```

Run only the NBA feature tests:

```bash
php artisan test tests/Feature/Nba
```

Run the NBA player statistics tests only:

```bash
php artisan test tests/Feature/Nba/NbaPlayerStatisticsTest.php
```

Run the NBA team statistics tests only:

```bash
php artisan test tests/Feature/Nba/NbaTeamStatisticsTest.php
```

PHP formatting check and fix (Laravel Pint):

```bash
# Windows
vendor\bin\pint --test
vendor\bin\pint

# macOS / Linux
./vendor/bin/pint --test
./vendor/bin/pint
```

PHP static analysis (Larastan/PHPStan level 7):

```bash
# Windows
vendor\bin\phpstan analyse --no-progress

# macOS / Linux
./vendor/bin/phpstan analyse --no-progress
```

Frontend type checking, formatting/linting, and build:

```bash
npm run types:check
npm run check
npm run check:fix   # optional: automatically fix formatting/lint issues
npm run build
```

Composer composite scripts defined in `composer.json`:

```bash
composer lint       # pint --parallel
composer lint:check # pint --parallel --test
composer test       # config:clear, lint:check, phpstan analyse, then artisan test
composer ci:check   # npm run check, npm run types:check, then composer test
```

Optional simulated caching benchmark (does not call the live API):

```bash
php artisan courtvision:benchmark
```

The CI workflow runs `composer setup`, creates the PostgreSQL test database, and then runs `composer ci:check`.

---

## 12. Project Directory Structure

```text
CourtVision/
├── app/
│   ├── Actions/Fortify/                  # User creation and password reset actions
│   ├── Console/Commands/
│   │   ├── BenchmarkNbaCaching.php       # Simulated in-memory NBA caching benchmark
│   │   └── InstallFeaturesCommand.php    # Feature installation command
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── AnalysisController.php
│   │   │   ├── Settings/                 # Profile and security controllers
│   │   │   └── Nba/
│   │   │       ├── NbaController.php     # Shared Inertia meta/quota helper
│   │   │       ├── TeamController.php
│   │   │       ├── PlayerController.php
│   │   │       └── GameController.php
│   │   ├── Middleware/
│   │   └── Requests/                     # Analysis, settings, auth requests
│   ├── Models/
│   │   ├── User.php
│   │   └── Analysis.php
│   ├── Policies/AnalysisPolicy.php
│   ├── Providers/                        # App and Fortify providers
│   └── Services/Nba/
│       ├── NbaApiClient.php
│       ├── NbaApiResult.php
│       ├── NbaCache.php
│       ├── NbaDataResult.php
│       ├── NbaGameService.php
│       ├── NbaNormalizer.php
│       ├── NbaPlayerService.php
│       ├── NbaQuotaGuard.php
│       ├── NbaSeason.php
│       └── NbaTeamService.php
├── bootstrap/
│   └── providers.php
├── config/
│   ├── fortify.php
│   └── services.php                      # NBA_API_* configuration
├── database/
│   ├── factories/
│   ├── migrations/                       # Users, cache, jobs, passkeys, 2FA, analyses
│   └── seeders/DatabaseSeeder.php
├── resources/
│   ├── css/app.css
│   ├── js/
│   │   ├── app.tsx                       # Inertia + React bootstrap
│   │   ├── actions/                      # Generated by Wayfinder (gitignored)
│   │   ├── routes/                       # Generated by Wayfinder (gitignored)
│   │   ├── components/
│   │   │   ├── nba/                      # Narrative, cards, status, statistics
│   │   │   ├── analyses/
│   │   │   ├── settings/
│   │   │   └── ui/                       # Reusable UI primitives
│   │   ├── layouts/
│   │   │   ├── nba/nba-layout.tsx
│   │   │   ├── app-layout.tsx
│   │   │   ├── auth-layout.tsx
│   │   │   └── settings/layout.tsx
│   │   ├── lib/
│   │   │   ├── nba.ts                    # Season formatting
│   │   │   └── utils.ts
│   │   ├── pages/
│   │   │   ├── nba/                      # intro, teams, players, games, conclusion
│   │   │   ├── analyses/                 # index, create, show, edit
│   │   │   ├── auth/
│   │   │   ├── settings/
│   │   │   └── dashboard.tsx
│   │   ├── types/
│   │   │   ├── nba.ts                    # Explicit NBA data contracts
│   │   │   └── analysis.ts
│   │   └── wayfinder/                    # Generated (gitignored)
│   └── views/app.blade.php               # Inertia root Blade view
├── routes/
│   ├── web.php                           # Public pages and analyses routes
│   ├── settings.php                      # Authenticated settings routes
│   └── console.php
├── tests/
│   ├── Feature/Nba/                      # API client, services, pages, statistics
│   ├── Feature/Analyses/                 # CRUD and access tests
│   ├── Feature/Auth/                     # Authentication tests
│   ├── Feature/Settings/                 # Profile and security tests
│   ├── Feature/CourtVisionPagesTest.php
│   ├── Feature/DashboardTest.php
│   └── TestCase.php
├── .env.example                          # Safe environment template (no real secrets)
├── composer.json / composer.lock
├── package.json / package-lock.json
├── phpunit.xml
├── phpstan.neon
├── pint.json
├── tsconfig.json
└── vite.config.ts
```

Generated Wayfinder route/action files under `resources/js/actions`, `resources/js/routes`, and `resources/js/wayfinder` are gitignored and produced by the Vite/Wayfinder plugin.

---

## 13. Important Backend and Frontend Files

### Backend Files

| File | Responsibility |
| --- | --- |
| `routes/web.php` | Registers public Inertia pages (`/`, `/teams`, `/players`, `/games`, `/conclusion`), authenticated dashboard, and analysis CRUD routes under `auth` + `verified` middleware. |
| `routes/settings.php` | Registers profile, security/password, appearance, and passkey endpoint routes with appropriate middleware and throttling. |
| `app/Http/Controllers/Nba/NbaController.php` | Shared base controller that converts an `NbaDataResult` into Inertia metadata and attaches the current quota snapshot. |
| `app/Http/Controllers/Nba/TeamController.php` | Validates team page filters (`q`, `conference`, `division`, `team`, `season`, `page`, `refresh`, `stats_refresh`); loads directory teams, computes filter options, loads team statistics only when a team is selected, and returns paginated Inertia props. |
| `app/Http/Controllers/Nba/PlayerController.php` | Validates player lookup parameters (`q`, `id`, `season`, `page`, `refresh`, `stats_refresh`); loads a profile plus season statistics for ID lookups, or a search result list; paginates profiles at 9 per page. |
| `app/Http/Controllers/Nba/GameController.php` | Validates `date` (`Y-m-d`) and `refresh`; defaults to today; returns normalized games and metadata. |
| `app/Services/Nba/NbaApiClient.php` | Sends server-side API-Sports requests with the API key header, checks configuration, reserves quota, and classifies HTTP/provider failures. |
| `app/Services/Nba/NbaQuotaGuard.php` | Maintains daily and per-minute request counters in Laravel cache and exposes a quota snapshot. |
| `app/Services/Nba/NbaCache.php` | Reads/writes fresh and stale cache entries and manages the 30-day-minimum stale backup TTL. |
| `app/Services/Nba/NbaNormalizer.php` | Normalizes teams, players, games, player game lines, season statistics, and standings merges; parses minutes, decimals, averages, shooting percentages, and handles row identity/deduplication. |
| `app/Services/Nba/NbaTeamService.php` | Loads and caches the NBA franchise directory; loads team season statistics, fetches and merges standings, caches partial/empty results, and handles stale fallback. |
| `app/Services/Nba/NbaPlayerService.php` | Handles player search (provider token + local filtering), ID lookup, season statistics aggregation, cache keys, and stale fallback. |
| `app/Services/Nba/NbaGameService.php` | Loads games for a date, normalizes them, caches current vs historical dates with different TTLs, and reports unsupported dates. |
| `app/Services/Nba/NbaSeason.php` | Defines the first supported season (`2015`) and current season determination plus descending season options. |
| `app/Services/Nba/NbaDataResult.php` / `NbaApiResult.php` | Value objects carrying normalized data or raw API results with source, status, message, HTTP status, timestamp, and stale metadata. |
| `app/Http/Controllers/AnalysisController.php` | Authenticated analysis search/filter/sort/pagination and CRUD flow with policy authorization and Inertia flash toasts. |
| `app/Models/Analysis.php` | Eloquent model for user-owned analyses and the supported category list. |
| `app/Policies/AnalysisPolicy.php` | Restricts analysis view/update/delete actions to the owning user. |
| `app/Models/User.php` | Authenticatable user model with email verification, two-factor authentication, passkeys, and the `analyses` relationship. |
| `config/services.php` | Central configuration for `NBA_API_*` values and cache TTL defaults. |
| `app/Console/Commands/BenchmarkNbaCaching.php` | Runs a simulated, isolated caching benchmark using fake HTTP responses and the array cache store. |
| `database/migrations/` | Creates users/sessions/password reset tables, cache, jobs, passkeys, two-factor columns, and analyses. |

### Frontend Files

| File | Responsibility |
| --- | --- |
| `resources/js/app.tsx` | Initializes Inertia with React, selects layouts by page name (`nba/*` uses `NbaLayout`), sets up theme initialization, tooltips, toaster, and Inertia progress styling. |
| `resources/js/pages/nba/intro.tsx` | Opening chapter: central question, chapter roadmap, reading principles, and navigation links. |
| `resources/js/pages/nba/teams.tsx` | Team directory filters, team cards, team statistics form/season selector, refresh controls, status/empty states, and narrative context. |
| `resources/js/pages/nba/players.tsx` | Player name/ID lookup, profile cards, links to player statistics, season selector, player statistics view, refresh controls, and status/empty states. |
| `resources/js/pages/nba/games.tsx` | Date picker, today shortcut, game cards, unsupported-date notice, refresh control, and narrative context. |
| `resources/js/pages/nba/conclusion.tsx` | Closing chapter tying the narrative and data limitations together. |
| `resources/js/components/nba/statistics.tsx` | `SeasonSelect` (accessible selector with visible "Selected season"), `PlayerStatsView`, and `TeamStatsView`; renders `null` metrics as **Not provided**. |
| `resources/js/components/nba/data-status.tsx` | `DataStatusBanner` (source badges, timestamps, refresh button, quota-aware disabling), `Pagination` (removes refresh parameters from links), and `DataEmptyState`. |
| `resources/js/components/nba/data-cards.tsx` | Reusable `TeamCard`, `PlayerCard`, and `GameCard` presentation components. |
| `resources/js/components/nba/narrative-ui.tsx` | Shared `NarrativeHero`, `InsightCard`, and `SectionPager` components used by public chapters. |
| `resources/js/components/nba/nba-navigation.tsx` | Responsive top navigation and mobile sheet navigation, including auth-aware links to login/register or dashboard/analyses. |
| `resources/js/layouts/nba/nba-layout.tsx` | Public narrative layout with skip link, navigation, main content target, and footer. |
| `resources/js/types/nba.ts` | Explicit TypeScript types for `NbaMeta`, `NbaQuota`, `Team`, `Player`, `Game`, `PlayerSeasonStats`, `TeamSeasonStats`, `TeamOption`, and pagination structures. |
| `resources/js/lib/nba.ts` | `formatSeason()` helper converting a start year such as `2024` into `2024–25`. |
| `resources/js/pages/analyses/*` and `resources/js/components/analyses/*` | Private analysis list, create/edit/show screens, forms, and delete confirmation UI. |
| `resources/js/pages/auth/*`, `resources/js/pages/settings/*`, and related layouts/components | Fortify/Passkey auth screens and account settings UI. |

---

## 14. Data Source and API Limitations

### Data Source

CourtVision's NBA data comes from **API-Sports API-NBA** (`https://v2.nba.api-sports.io` by default) using the server-side endpoints listed in [Section 6](#6-nba-api-integration-and-caching). No other NBA data source is integrated, and the application does not scrape or generate replacement data.

### Known Limitations and Handling

- **Provider key required for live data:** Without `NBA_API_KEY`, the UI reports the provider as not configured and makes no network requests.
- **External quotas and plan limits:** API-Sports availability, accessible seasons, rate limits, and historical date coverage depend on the provider account/plan. The app enforces its own daily (`NBA_API_DAILY_BUDGET`, default 85) and per-minute (`NBA_API_PER_MINUTE_LIMIT`, default 10) limits to avoid exhausting provider quota.
- **Points allowed is unavailable:** `/teams/statistics` does not include a points-allowed value in the verified response structure. `TeamSeasonStats.points_allowed` is always `null` and renders as **Not provided**; it is never approximated from `plusMinus` or another statistic.
- **Team record depends on standings:** Wins, losses, and win percentage come from `/standings`. If standings are unavailable or do not include the team, the team summary is still returned with those three values marked unavailable and an explanatory message. If standings fail during a refresh and a previous successful result exists, the existing stale fallback is returned.
- **Player statistics depend on returned game lines:** Per-game averages and shooting totals only include valid rows returned by the provider for that player and season. Rows with missing or mismatched `player.id` are ignored; duplicate non-null `game.id` rows are counted once. Missing metrics remain `null`; zero is treated as a real value.
- **Shooting percentages are derived only when possible:** Player percentages require complete made/attempted pairs; team percentages use the provider percentage when present or calculate from made/attempted when both exist. If neither is available, the value is `null`.
- **Minutes formats:** The provider may return minutes as numbers, numeric strings, `MM:SS`, `--`, or `null`. Invalid values are normalized to `null`, and the played-game rule uses minutes greater than zero when available, otherwise presence of points.
- **Historical games may be unsupported:** The provider can reject older dates. The games page reports the `unsupported` state with an explanation rather than filling in missing results.
- **Missing fields are never fabricated:** Empty responses, malformed payloads, network failures, rate limits, unauthorized credentials, and provider errors are represented with explicit statuses/messages. The UI distinguishes unavailable/empty data from zero values and does not invent rankings, averages, charts, or statistics.
- **Stale data may be served after failures:** If a previous successful lookup exists, failed refreshes return it with stale metadata and timestamp so the interface can label older data clearly.
- **No live API use in automated tests:** Tests exclusively mock provider HTTP interactions.

---

## 15. Contributors

> Replace the placeholders below with the confirmed group member names, roles, and course/instructor details before final submission.

| Name | Role / Contribution | Contact |
| --- | --- | --- |
| `[Contributor 1]` | `[Role / contribution]` | `[Optional contact]` |
| `[Contributor 2]` | `[Role / contribution]` | `[Optional contact]` |
| `[Contributor 3]` | `[Role / contribution]` | `[Optional contact]` |

**Course / Institution:** `[Course code and name]` — `[Institution]`  
**Instructor:** `[Instructor name]`

Repository Git history contains commits attributed to `Gabriel Picato` and `glynangelo`; full names, roles, and complete group membership are not documented in the project files, so they are not asserted here.
