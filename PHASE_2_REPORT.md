# CourtVision Phase 2 Implementation Report

Date: 2026-12-19

## Status

Phase 2 is implemented and verified in the local workspace. All changes are currently uncommitted in the working tree.

Verification results:

- Laravel test suite: **106 tests passed, 758 assertions**
- Pint: **passed**
- PHPStan: **passed (0 errors)**
- TypeScript (`npm run types:check`): **passed**
- Frontend lint/format (`npm run check`): **passed**
- Production build (`npm run build`): **passed**
- Development database migration: `2026_12_19_000000_create_analyses_table` applied successfully to `110_FINAL` without modifying existing users or records

## Implemented Features

### 1. Server-side NBA API integration

Added a service layer under `app/Services/Nba/`:

- `NbaApiClient` — Laravel HTTP client with configurable base URL and timeout, server-side `x-apisports-key` header, and structured classifications for:
    - missing configuration (`not_configured`)
    - authentication failures (`unauthorized`)
    - rate limits (`rate_limited`)
    - provider plan/date/season restrictions (`unsupported`)
    - provider server or connection failures (`provider_error`)
    - malformed/missing response payloads (`invalid_response`)
    - internal quota exhaustion (`budget_exhausted`)
    - empty successful responses (`empty`)
- `NbaQuotaGuard` — internal ~85 requests/day and 10 requests/minute guard backed by the cache store.
- `NbaCache` — primary TTL cache plus a longer-lived fallback copy so failed refreshes can return the last successful response as stale data.
- `NbaNormalizer` — defensive normalization of teams, players, and games with missing fields returned as `null` rather than fabricated values.
- `NbaTeamService`, `NbaPlayerService`, `NbaGameService` — cached data access with live/cache/stale/unavailable states.
- `NbaApiResult`, `NbaDataResult` — typed result objects.

Configuration:

- Extended `config/services.php` under `services.nba` with key, URL, timeout, daily budget, per-minute limit, and cache TTLs.
- Added `NBA_API_TIMEOUT`, `NBA_API_DAILY_BUDGET`, `NBA_API_PER_MINUTE_LIMIT` to `.env.example`.
- `NBA_API_KEY` remains server-side only and is never exposed to Vite or frontend code.
- `phpunit.xml` forces `NBA_API_KEY=""`, `NBA_API_URL=https://nba.test`, and `CACHE_STORE=array` so tests cannot call the live provider.
- `tests/TestCase.php` enables `Http::preventStrayRequests()` so any accidental live HTTP request fails tests.

Cache policy:

- Teams: 24 hours (`teams` TTL 86400)
- Player lookups: 24 hours (`player` TTL 86400)
- Current-day games: 5 minutes (`games_current` TTL 300)
- Historical games: 7 days when accessible (`games_historical` TTL 604800)
- Last successful payload retained for stale fallback for up to 30 days
- Empty game lists are cached to avoid repeated provider calls
- Blank player searches make no provider request (`status: idle`)

### 2. Public NBA pages with real data presentation

Routes preserved:

- `GET /teams` → `Nba\TeamController` (`teams`)
- `GET /players` → `Nba\PlayerController` (`players`)
- `GET /games` → `Nba\GameController` (`games`)

Implemented server-side behavior and React pages:

- **Teams (`/teams`)**
    - Filters provider records to `nbaFranchise === true`
    - Sorted by name
    - Server-side search (`q`) across name, nickname, city, and code
    - Server-side conference and division filters
    - Server-side pagination, 12 teams per page
    - Deliberate refresh via `?refresh=1`
- **Players (`/players`)**
    - Name search via `q` and provider ID lookup via `id`
    - Player ID takes precedence when both are supplied
    - Server-side pagination, 9 players per page
    - No provider request until a query or ID is submitted
    - Deliberate refresh via `?refresh=1`
    - Invalid IDs and invalid input are validated
- **Games (`/games`)**
    - Date-based lookup (`date=YYYY-MM-DD`), defaulting to today
    - Invalid date formats rejected by validation
    - Provider plan/date restrictions shown as an honest `unsupported` state with explanatory copy
    - Deliberate refresh via `?refresh=1`

Shared frontend additions:

- `resources/js/types/nba.ts`, `resources/js/types/analysis.ts`, updated `resources/js/types/index.ts`
- `resources/js/components/nba/data-status.tsx` — status banner with source/status badges, stale indicator, fetched timestamp, quota usage, loading spinner, deliberate refresh control, empty/error states, and server pagination links
- `resources/js/components/nba/data-cards.tsx` — `TeamCard`, `PlayerCard`, `GameCard` with logo fallbacks and honest "Not provided" fields
- Updated `resources/js/pages/nba/teams.tsx`, `players.tsx`, `games.tsx`
- Removed the unused `DataPlaceholder` preview component from `narrative-ui.tsx`
- Updated outdated "later phase" copy in `dashboard.tsx` and `nba/conclusion.tsx` to describe the live data and private analyses workspace

### 3. User-owned analyses CRUD

Database:

- Migration `database/migrations/2026_12_19_000000_create_analyses_table.php`
    - `id`
    - `user_id` foreign key to `users` with cascade delete
    - `title` (120)
    - `category` (60)
    - `body` (text)
    - timestamps
    - indexes on `(user_id, created_at)` and `(user_id, category)`
- Applied to development database `110_FINAL` in batch 2

Backend:

- `App\Models\Analysis` with `user()` relation and fixed categories:
    - Game Analysis
    - Team Analysis
    - Player Analysis
    - League Trends
    - Other
- `User::analyses()` relation added
- `AnalysisFactory`
- `AnalysisPolicy` registered in `AppServiceProvider` via `Gate::policy(Analysis::class, AnalysisPolicy::class)`
    - `view`, `update`, and `delete` require `$user->id === $analysis->user_id`
- `StoreAnalysisRequest` and `UpdateAnalysisRequest`
    - Title required, max 120
    - Category required and in fixed list
    - Body required, min 20, max 20000
    - `user_id` is never accepted from request input; store always assigns the authenticated user
- `AnalysisController` with ownership enforcement through policy authorization on show/edit/update/delete
- Index only queries the authenticated user's analyses, with:
    - case-insensitive search across title and body (`q`)
    - category filter
    - sorting (`newest`, `oldest`, `title`)
    - pagination 9 per page with query string preserved
    - total count and categories-used stats for the authenticated user only
- Flash toasts on create/update/delete using the existing Inertia flash toast pattern

Routes (`auth` + `verified` middleware):

- `GET /analyses` → `analyses`
- `GET /analyses/create` → `analyses.create`
- `POST /analyses` → `analyses.store`
- `GET /analyses/{analysis}` → `analyses.show`
- `GET /analyses/{analysis}/edit` → `analyses.edit`
- `PATCH /analyses/{analysis}` → `analyses.update`
- `DELETE /analyses/{analysis}` → `analyses.destroy`
- Numeric constraint on `{analysis}`

Frontend:

- `resources/js/pages/analyses/index.tsx` — paginated, searchable, category-filterable, sortable private library with stats, create button, edit/delete controls, empty library/filtered-empty states, and delete confirmation
- `resources/js/pages/analyses/create.tsx`
- `resources/js/pages/analyses/show.tsx` — full analysis body plus edit/delete actions
- `resources/js/pages/analyses/edit.tsx`
- `resources/js/components/analyses/analysis-form.tsx` — shared create/edit form with validation errors and character count
- `resources/js/components/analyses/delete-analysis-dialog.tsx` — confirmation dialog

UI deletion controls are convenience only; ownership is enforced by the backend policy on every view/edit/update/delete request.

### 4. Benchmark command

Added `app/Console/Commands/BenchmarkNbaCaching.php`:

```bash
php artisan courtvision:benchmark
```

- Uses the `array` cache store and fakes the NBA HTTP client with a simulated 200 ms provider latency.
- Does not touch the development cache store or make live provider requests.
- Restores the original cache driver and NBA config after running.
- Measures live vs cached reads and server-side search/pagination on cached teams.

Actual local run output:

```text
CourtVision NBA caching benchmark (isolated in-memory cache, simulated provider latency 200 ms)

+-------------------------------------------------+--------+-----------+------+-----------------------------------------------------------------------------------+
| Scenario | Source | Time (ms) | Rows | Notes |
+-------------------------------------------------+--------+-----------+------+-----------------------------------------------------------------------------------+
| Teams: first load (simulated live) | live | 315.25 | 30 | Includes one simulated HTTP request and NBA-franchise filtering |
| Teams: repeat load (cached) | cache | 0.36 | 30 | No HTTP request; served from cache for up to 24 hours |
| Teams: server-side search + page slice (cached) | cache | 0.04 | 12 | Filtered 30 cached teams, returned 12 rows for page 1 with no extra provider call |
| Player search: first load (simulated live) | live | 201.41 | 12 | Includes one simulated HTTP request |
| Player search: repeat load (cached) | cache | 0.03 | 12 | No HTTP request; profiles cached for up to 24 hours |
| Games: first load (simulated live) | live | 215.48 | 4 | Includes one simulated HTTP request for today |
| Games: repeat load (cached) | cache | 0.03 | 4 | No HTTP request; current-day games cached for 5 minutes |
+-------------------------------------------------+--------+-----------+------+-----------------------------------------------------------------------------------+

Internal quota guard after benchmark: 3/85 daily requests used, 82 remaining (expected 3 simulated live requests).
The development cache store was never used; all benchmark data stayed in the array store.
```

Notes on measurements:

- These are local simulated measurements against `Http::fake`, not live API-Sports latency. The simulated latency is built into the fake handler.
- The first teams load measured 315.25 ms, which includes one-time class/service warm-up in addition to the simulated 200 ms provider delay; later live reads measured close to 200 ms plus overhead.
- The benchmark demonstrates the relative cost difference between one simulated provider round trip and subsequent cache hits and cached server-side filtering/pagination.

## Tests Added

### NBA (`tests/Feature/Nba/`)

- `NbaApiClientTest`
    - missing key makes no HTTP request
    - server-side key header sent
    - empty response classification
    - 401/403 unauthorized classification
    - 429 rate limit classification
    - 5xx provider error classification
    - invalid JSON and missing response list classification
    - provider plan/date errors classified as `unsupported`
    - connection failure classification
    - daily budget exhaustion and quota snapshot
    - per-minute guard
- `NbaTeamServiceTest`
    - NBA franchise filtering and sorting
    - cache hit avoids second HTTP request
    - failed refresh returns stale data
    - failed first request returns unavailable
    - failed refresh after primary TTL expiry still returns stale data
    - empty provider response keeps last successful teams
- `NbaPlayerServiceTest`
    - search normalization and cache hit
    - ID lookup with missing fields handled gracefully
    - blank search is idle with no HTTP request
    - empty search result
    - stale fallback on refresh failure
    - stale fallback after primary TTL expiry
- `NbaGameServiceTest`
    - current-day 5-minute caching and cache expiry
    - historical 7-day caching
    - unsupported date handling
    - stale fallback after primary TTL expiry
    - empty game list caching
- `NbaPagesTest`
    - teams page pagination, search, conference filter, cached metadata, quota usage
    - players page idle state without provider call
    - players search pagination and ID lookup
    - invalid player ID validation
    - games page rendering, cache hit, deliberate refresh
    - unsupported dates
    - invalid date validation

### Analyses (`tests/Feature/Analyses/`)

- `AnalysisAccessTest`
    - guests redirected from all analysis routes
    - unverified users redirected to verification notice
    - owner can view, edit, update, and delete own analysis
    - another user receives 403 on view/edit/update/delete and record remains unchanged
    - index only lists authenticated user's analyses
    - submitted `user_id` is ignored and authenticated user is always the owner
- `AnalysisCrudTest`
    - create/edit pages render with categories
    - create redirects to show page and persists owner
    - validation for store and update
    - pagination of 9 per page
    - search, category filter, and sorting
    - stats reflect only the user's records
    - show page renders analysis

All existing Phase 0/1 tests for pages, dashboard, Fortify authentication, password reset, email verification, two-factor challenge, profile, and security settings continue to pass.

## Files Added or Modified

Backend added:

- `app/Console/Commands/BenchmarkNbaCaching.php`
- `app/Http/Controllers/AnalysisController.php`
- `app/Http/Controllers/Nba/NbaController.php`
- `app/Http/Controllers/Nba/TeamController.php`
- `app/Http/Controllers/Nba/PlayerController.php`
- `app/Http/Controllers/Nba/GameController.php`
- `app/Http/Requests/Analyses/StoreAnalysisRequest.php`
- `app/Http/Requests/Analyses/UpdateAnalysisRequest.php`
- `app/Models/Analysis.php`
- `app/Policies/AnalysisPolicy.php`
- `app/Services/Nba/NbaApiClient.php`
- `app/Services/Nba/NbaApiResult.php`
- `app/Services/Nba/NbaCache.php`
- `app/Services/Nba/NbaDataResult.php`
- `app/Services/Nba/NbaGameService.php`
- `app/Services/Nba/NbaNormalizer.php`
- `app/Services/Nba/NbaPlayerService.php`
- `app/Services/Nba/NbaQuotaGuard.php`
- `app/Services/Nba/NbaTeamService.php`
- `database/factories/AnalysisFactory.php`
- `database/migrations/2026_12_19_000000_create_analyses_table.php`

Backend modified:

- `app/Models/User.php`
- `app/Providers/AppServiceProvider.php`
- `config/services.php`
- `.env.example`
- `phpunit.xml`
- `routes/web.php`
- `tests/TestCase.php`

Frontend added:

- `resources/js/components/analyses/analysis-form.tsx`
- `resources/js/components/analyses/delete-analysis-dialog.tsx`
- `resources/js/components/nba/data-cards.tsx`
- `resources/js/components/nba/data-status.tsx`
- `resources/js/pages/analyses/create.tsx`
- `resources/js/pages/analyses/edit.tsx`
- `resources/js/pages/analyses/show.tsx`
- `resources/js/types/analysis.ts`
- `resources/js/types/nba.ts`

Frontend modified:

- `resources/js/components/nba/narrative-ui.tsx`
- `resources/js/pages/analyses/index.tsx`
- `resources/js/pages/dashboard.tsx`
- `resources/js/pages/nba/conclusion.tsx`
- `resources/js/pages/nba/games.tsx`
- `resources/js/pages/nba/players.tsx`
- `resources/js/pages/nba/teams.tsx`
- `resources/js/types/index.ts`

Tests added:

- `tests/Feature/Nba/NbaApiClientTest.php`
- `tests/Feature/Nba/NbaTeamServiceTest.php`
- `tests/Feature/Nba/NbaPlayerServiceTest.php`
- `tests/Feature/Nba/NbaGameServiceTest.php`
- `tests/Feature/Nba/NbaPagesTest.php`
- `tests/Feature/Analyses/AnalysisAccessTest.php`
- `tests/Feature/Analyses/AnalysisCrudTest.php`

## Provider Endpoints Used

- `GET /teams` — NBA teams, filtered locally by `nbaFranchise`
- `GET /players?id={id}` — player profile lookup by provider ID
- `GET /players?search={term}` — player search by name (implemented with graceful error handling; provider availability on the current free plan has not been exhaustively verified)
- `GET /games?date=YYYY-MM-DD` — games for a date

All requests include the server-side `x-apisports-key` header and use the configured timeout.

## Known Limitations and Notes

- API-Sports free plan restricts which game dates are accessible. Historical date requests beyond the plan window return a clear `unsupported` state instead of fabricated data.
- Earlier provider verification used 5 live requests. This implementation and its tests do not make additional live requests; automated tests use `Http::fake`.
- Live player search availability on the current plan depends on the provider; failures are presented honestly with an error/stale state.
- The benchmark uses simulated latency and should not be interpreted as a measurement of live API-Sports performance.
- No explicit manual refresh loops or aggressive polling were added; refresh is user-triggered and quota-aware.
- Auth verification/link behavior, logout, password reset, 2FA/recovery codes, passkeys, and profile/security settings were preserved. Automated tests cover email verification, logout, password reset, 2FA challenge rendering, and security/profile routes.
- Browser-level manual checks that still require a running app (`php artisan serve` plus `npm run dev`, using `http://localhost:8000` for passkey flows) include clicking a real verification email link, confirming browser Back after logout, unknown-email password reset UI messaging, recovery-code sign-in, and passkey removal. The underlying routes are present via `php artisan route:list --name=verification` and the existing Fortify test suite passes.

## Suggested Next Steps

1. Review the uncommitted Phase 2 changes and commit them.
2. Start the Laravel server and Vite dev server, then complete the manual browser checks listed above.
3. Optionally perform a small number of deliberate live provider checks within the remaining daily quota to confirm player search availability and current games behavior on the active plan.
4. Continue with future phases as needed.
