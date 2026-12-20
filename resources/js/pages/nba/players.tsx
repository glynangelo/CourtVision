import { Head, Link, router } from '@inertiajs/react';
import { RotateCcw, Search, UserSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { PlayerCard } from '@/components/nba/data-cards';
import {
    DataEmptyState,
    DataStatusBanner,
    Pagination,
} from '@/components/nba/data-status';
import { NarrativeHero, SectionPager } from '@/components/nba/narrative-ui';
import { PlayerStatsView, SeasonSelect } from '@/components/nba/statistics';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { formatSeason } from '@/lib/nba';
import { cn } from '@/lib/utils';
import { games, players, teams } from '@/routes';
import type { NbaMeta, Paginated, Player, PlayerSeasonStats } from '@/types';

const fieldGuide = [
    {
        title: 'Identity and team',
        description:
            'Player ID, name, jersey number, and position identify the athlete. The team name, or team ID when no name is listed, connects the profile to the organization from the Teams chapter.',
    },
    {
        title: 'Physical details',
        description:
            "Height and weight are listed measurements. They describe a player's size and should be read as context, not as ability or output.",
    },
    {
        title: 'Background and experience',
        description:
            "Birth date, birth country, college, affiliation, NBA start year, and pro seasons describe a player's route into the league. Missing values are labeled as not provided.",
    },
];

type Props = {
    players: Paginated<Player>;
    filters: {
        q: string;
        id: number | null;
        season: number;
        refresh: boolean;
    };
    seasons: number[];
    playerStats: PlayerSeasonStats | null;
    statsMeta: NbaMeta;
    meta: NbaMeta;
    hasQuery: boolean;
};

type PendingAction =
    | 'apply'
    | 'refresh'
    | 'reset'
    | 'season'
    | 'statsRefresh'
    | null;

function sameParams(
    left: Record<string, string | number>,
    right: Record<string, string | number>,
): boolean {
    const leftKeys = Object.keys(left);

    return (
        leftKeys.length === Object.keys(right).length &&
        leftKeys.every((key) => String(left[key]) === String(right[key]))
    );
}

export default function NbaPlayers({
    players: playerPage,
    filters,
    seasons,
    playerStats,
    statsMeta,
    meta,
    hasQuery,
}: Props) {
    const [query, setQuery] = useState(filters.q ?? '');
    const [playerId, setPlayerId] = useState(
        filters.id !== null ? String(filters.id) : '',
    );
    const [pending, setPending] = useState<PendingAction>(null);
    const loading = pending !== null;

    useEffect(() => {
        setQuery(filters.q ?? '');
        setPlayerId(filters.id !== null ? String(filters.id) : '');
    }, [filters.q, filters.id]);

    const go = (
        params: Record<string, string | number>,
        action: Exclude<PendingAction, null>,
    ) => {
        if (pending !== null) {
            return;
        }

        router.get(players.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: [
                'players',
                'filters',
                'meta',
                'hasQuery',
                'seasons',
                'playerStats',
                'statsMeta',
            ],
            onStart: () => setPending(action),
            onFinish: () => setPending(null),
        });
    };

    const draftParams = (): Record<string, string | number> => {
        if (playerId.trim() !== '') {
            return { id: playerId.trim() };
        }

        if (query.trim() !== '') {
            return { q: query.trim() };
        }

        return {};
    };

    const committedParams = (): Record<string, string | number> => {
        if (filters.id !== null) {
            return { id: filters.id };
        }

        if (filters.q.trim() !== '') {
            return { q: filters.q.trim() };
        }

        return {};
    };

    const hasPendingChanges = !sameParams(draftParams(), committedParams());
    const committedHasFilters = Object.keys(committedParams()).length > 0;

    const refreshCommitted = () => {
        if (loading || !hasQuery) {
            return;
        }

        go({ ...committedParams(), refresh: 1 }, 'refresh');
    };

    const changeSeason = (season: number) => {
        if (loading || season === filters.season) {
            return;
        }

        go({ ...committedParams(), season }, 'season');
    };

    const refreshStats = () => {
        if (loading || filters.id === null) {
            return;
        }

        go(
            {
                id: filters.id,
                season: filters.season,
                stats_refresh: 1,
            },
            'statsRefresh',
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        const params = draftParams();

        if (Object.keys(params).length === 0) {
            reset();
            return;
        }

        if (hasPendingChanges) {
            go(params, 'apply');
        }
    };

    const reset = () => {
        if (loading) {
            return;
        }

        setQuery('');
        setPlayerId('');

        if (committedHasFilters) {
            go({}, 'reset');
        }
    };

    const canRefresh = hasQuery;
    const applyDisabled = loading || !hasPendingChanges;
    const resetDisabled =
        loading || (query === '' && playerId === '' && !committedHasFilters);
    const lookupSummary =
        filters.id !== null
            ? `player ID ${filters.id}`
            : filters.q.trim() !== ''
              ? `search “${filters.q.trim()}”`
              : '';
    const showingAnnouncement = hasQuery
        ? `Showing ${playerPage.data.length} of ${playerPage.total} player ${
              playerPage.total === 1 ? 'profile' : 'profiles'
          }${lookupSummary ? ` for ${lookupSummary}` : ''}`
        : 'No player lookup active';
    const statusAnnouncement =
        pending === 'apply' || pending === 'reset'
            ? 'Loading player profiles'
            : pending === 'season'
              ? 'Loading player season statistics'
              : pending === 'statsRefresh'
                ? 'Refreshing player season statistics'
                : showingAnnouncement;

    return (
        <>
            <Head title="The players: the athletes behind the game" />

            <NarrativeHero
                eyebrow="Chapter 03 of 05 · Players"
                title="The players: the athletes behind the game"
                description="The Teams chapter showed who competes and where each franchise sits. This chapter shifts the view from organizations to individuals: a player profile brings together position, team affiliation, physical details, and background, the details that help you recognize the athlete inside the team context. Those profiles set up the games where teams and players meet."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section aria-labelledby="player-lookup-heading">
                    <div className="max-w-2xl">
                        <h2
                            id="player-lookup-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                        >
                            Search player profiles
                        </h2>
                        <p className="mt-3 leading-7 text-pretty text-muted-foreground">
                            Use the lookup to find a player by name or by player
                            ID. Results show the profile fields available for
                            that player, and missing details are marked as not
                            provided.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <form
                            onSubmit={submit}
                            aria-label="Look up a player"
                            className="border-y border-border/70 bg-card/40 px-4 py-5 sm:px-5"
                        >
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_200px_auto]">
                                <div className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                                    <Label htmlFor="player-search">
                                        Player name
                                    </Label>
                                    <div className="relative">
                                        <Search
                                            aria-hidden="true"
                                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                        />
                                        <Input
                                            id="player-search"
                                            value={query}
                                            onChange={(event) =>
                                                setQuery(event.target.value)
                                            }
                                            placeholder="e.g. LeBron James"
                                            maxLength={60}
                                            disabled={loading}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-1.5">
                                    <Label htmlFor="player-id">
                                        Or player ID
                                    </Label>
                                    <Input
                                        id="player-id"
                                        type="number"
                                        min={1}
                                        value={playerId}
                                        onChange={(event) =>
                                            setPlayerId(event.target.value)
                                        }
                                        placeholder="e.g. 265"
                                        disabled={loading}
                                    />
                                </div>

                                <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-1">
                                    <Button
                                        type="submit"
                                        disabled={applyDisabled}
                                        aria-label="Look up player"
                                    >
                                        {pending === 'apply' ? (
                                            <Spinner />
                                        ) : (
                                            <Search
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        )}
                                        Look up
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={reset}
                                        disabled={resetDisabled}
                                    >
                                        {pending === 'reset' ? (
                                            <Spinner />
                                        ) : (
                                            <RotateCcw
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        )}
                                        Reset
                                    </Button>
                                </div>
                            </div>

                            <p className="mt-4 border-t border-border/60 pt-3 text-xs leading-5 text-pretty text-muted-foreground">
                                Player IDs follow the data provider&apos;s
                                numbering. If you enter both a name and an ID,
                                the ID is used.
                            </p>
                        </form>

                        <DataStatusBanner
                            meta={meta}
                            title="Player profiles"
                            onRefresh={
                                canRefresh ? refreshCommitted : undefined
                            }
                            refreshing={pending === 'refresh'}
                            busy={loading}
                        />

                        <p role="status" aria-live="polite" className="sr-only">
                            {statusAnnouncement}
                        </p>

                        <div
                            aria-busy={loading}
                            className={cn(
                                'space-y-5 transition-opacity',
                                loading && 'opacity-60',
                            )}
                        >
                            {playerPage.data.length > 0 ? (
                                <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                                    {playerPage.data.map((player) => (
                                        <PlayerCard
                                            key={player.id}
                                            player={player}
                                            action={
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-full"
                                                >
                                                    <Link
                                                        href={players.url({
                                                            query: {
                                                                id: player.id,
                                                                season: filters.season,
                                                            },
                                                        })}
                                                        preserveScroll
                                                    >
                                                        <UserSearch
                                                            aria-hidden="true"
                                                            className="size-4"
                                                        />
                                                        View{' '}
                                                        {formatSeason(
                                                            filters.season,
                                                        )}{' '}
                                                        statistics
                                                    </Link>
                                                </Button>
                                            }
                                        />
                                    ))}
                                </div>
                            ) : (
                                <DataEmptyState
                                    icon={UserSearch}
                                    title={
                                        hasQuery
                                            ? 'No player profile to show'
                                            : 'Search for a player'
                                    }
                                    description={
                                        meta.status === 'ok' ||
                                        meta.status === 'empty'
                                            ? hasQuery
                                                ? 'No player matched this lookup. Try a different name or player ID.'
                                                : 'Use the search above to find a player by name or ID.'
                                            : (meta.message ??
                                              'No player data is available right now. Try refreshing or starting a new lookup.')
                                    }
                                />
                            )}

                            <Pagination paginator={playerPage} />
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="player-stats-heading"
                    className="border-t border-border/60 pt-10"
                >
                    <div className="max-w-2xl">
                        <h2
                            id="player-stats-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                        >
                            Player season statistics
                        </h2>
                        <p className="mt-3 leading-7 text-pretty text-muted-foreground">
                            Choose a season to load per-game averages for the
                            player being viewed. Search results link each
                            profile to its statistics, and a player ID lookup
                            loads the profile and statistics together.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <div className="border-y border-border/70 bg-card/40 px-4 py-4 sm:px-5">
                            <div className="grid gap-3 sm:max-w-xs">
                                <SeasonSelect
                                    id="player-stats-season"
                                    seasons={seasons}
                                    value={filters.season}
                                    onChange={changeSeason}
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <DataStatusBanner
                            meta={statsMeta}
                            title="Player season statistics"
                            onRefresh={
                                filters.id !== null ? refreshStats : undefined
                            }
                            refreshing={pending === 'statsRefresh'}
                            busy={loading}
                        />

                        <div
                            aria-busy={loading}
                            className={cn(
                                'space-y-5 transition-opacity',
                                loading && 'opacity-60',
                            )}
                        >
                            {playerStats ? (
                                <PlayerStatsView
                                    stats={playerStats}
                                    season={playerStats.season}
                                />
                            ) : (
                                <DataEmptyState
                                    icon={UserSearch}
                                    title={
                                        filters.id !== null
                                            ? 'No player statistics to show'
                                            : 'Select a player for season statistics'
                                    }
                                    description={
                                        filters.id !== null &&
                                        (statsMeta.status === 'empty' ||
                                            statsMeta.status === 'ok')
                                            ? `No player statistics were returned for player ID ${filters.id} in ${formatSeason(filters.season)}. Try another season.`
                                            : filters.id !== null
                                              ? (statsMeta.message ??
                                                'Player statistics are not available for this season. Try another season or refresh.')
                                              : `Look up a player by ID or choose View ${formatSeason(filters.season)} statistics on a player profile to load season averages.`
                                    }
                                />
                            )}
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="player-context-heading"
                    className="border-t border-border/60 pt-8"
                >
                    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
                        <div>
                            <h2
                                id="player-context-heading"
                                className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                            >
                                The athlete inside the team structure
                            </h2>
                            <div className="mt-4 space-y-4 leading-7 text-pretty text-muted-foreground">
                                <p>
                                    The Teams chapter showed how franchises are
                                    identified and grouped. This chapter changes
                                    the scale: instead of the organization, you
                                    are looking at one athlete at a time.
                                </p>
                                <p>
                                    A player profile brings together identity,
                                    team affiliation, physical details, and
                                    background. Those fields help you recognize
                                    who a player is and where they fit, while
                                    keeping the team context from the previous
                                    chapter in view.
                                </p>
                            </div>
                            <p className="mt-6 text-sm leading-6 text-pretty text-foreground">
                                A player profile is a record of identity and
                                context, not a performance summary. It tells you
                                who the athlete is and where they are listed;
                                the Games chapter shows the matchups where teams
                                and players meet.
                            </p>
                        </div>

                        <div>
                            <h2 className="font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                                What each part of a profile shows
                            </h2>
                            <dl className="mt-6 border-t border-border/70">
                                {fieldGuide.map((item) => (
                                    <div
                                        key={item.title}
                                        className="grid gap-2 border-b border-border/70 py-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-x-5"
                                    >
                                        <dt className="font-display text-lg leading-snug font-semibold tracking-tight text-balance">
                                            {item.title}
                                        </dt>
                                        <dd className="text-sm leading-6 text-pretty text-muted-foreground">
                                            {item.description}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous chapter · Teams',
                        title: 'The teams: the franchises behind the competition',
                        href: teams(),
                        context:
                            'Return to the directory and the league structure behind it.',
                    }}
                    next={{
                        label: 'Next chapter · Games',
                        title: 'The games: where performance meets the scoreboard',
                        href: games(),
                        context:
                            'See how teams and players meet on a dated scoreboard.',
                    }}
                />
            </div>
        </>
    );
}
