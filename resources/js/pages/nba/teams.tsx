import { Head, router } from '@inertiajs/react';
import { Building2, Info, Map, RotateCcw, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { TeamCard } from '@/components/nba/data-cards';
import {
    DataEmptyState,
    DataStatusBanner,
    Pagination,
} from '@/components/nba/data-status';
import { NarrativeHero, SectionPager } from '@/components/nba/narrative-ui';
import { SeasonSelect, TeamStatsView } from '@/components/nba/statistics';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { formatSeason } from '@/lib/nba';
import { cn } from '@/lib/utils';
import { home, players, teams } from '@/routes';
import type {
    NbaMeta,
    Paginated,
    Team,
    TeamOption,
    TeamSeasonStats,
} from '@/types';

const directoryNotes = [
    {
        icon: Building2,
        title: 'Identity',
        description:
            'Name, code, city, and logo identify a franchise and give it a recognizable place in the directory.',
    },
    {
        icon: Map,
        title: 'Conference and division',
        description:
            'Conference and division labels show where a franchise sits in the league structure. They group teams; they do not rank them or measure form.',
    },
    {
        icon: Info,
        title: 'What the entry leaves out',
        description:
            'A team entry carries organizational context only. It does not include standings, records, or results; those belong to the Games chapter and its dated scoreboard.',
    },
];

type Props = {
    teams: Paginated<Team>;
    filters: {
        q: string;
        conference: string | null;
        division: string | null;
        team: number | null;
        season: number;
        refresh: boolean;
    };
    seasons: number[];
    teamOptions: TeamOption[];
    teamStats: TeamSeasonStats | null;
    statsMeta: NbaMeta;
    conferences: string[];
    divisions: string[];
    meta: NbaMeta;
};

type PendingAction =
    | 'apply'
    | 'reset'
    | 'refresh'
    | 'stats'
    | 'statsRefresh'
    | null;

export default function NbaTeams({
    teams: teamPage,
    filters,
    seasons,
    teamOptions,
    teamStats,
    statsMeta,
    conferences,
    divisions,
    meta,
}: Props) {
    const [query, setQuery] = useState(filters.q ?? '');
    const [conference, setConference] = useState(filters.conference ?? 'all');
    const [division, setDivision] = useState(filters.division ?? 'all');
    const [selectedTeam, setSelectedTeam] = useState(
        filters.team !== null ? String(filters.team) : '',
    );
    const [selectedSeason, setSelectedSeason] = useState(
        String(filters.season),
    );
    const [pending, setPending] = useState<PendingAction>(null);
    const loading = pending !== null;
    const committedQuery = filters.q.trim();
    const committedConference = filters.conference ?? 'all';
    const committedDivision = filters.division ?? 'all';
    const hasPendingChanges =
        query.trim().toLowerCase() !== committedQuery.toLowerCase() ||
        conference !== committedConference ||
        division !== committedDivision;
    const hasCommittedFilters =
        committedQuery !== '' ||
        filters.conference !== null ||
        filters.division !== null;

    useEffect(() => {
        setQuery(filters.q ?? '');
        setConference(filters.conference ?? 'all');
        setDivision(filters.division ?? 'all');
    }, [filters.q, filters.conference, filters.division]);

    useEffect(() => {
        setSelectedTeam(filters.team !== null ? String(filters.team) : '');
        setSelectedSeason(String(filters.season));
    }, [filters.team, filters.season]);

    const requestParams = (
        source: {
            q: string;
            conference: string | null;
            division: string | null;
        },
        overrides: Record<string, string | number | undefined> = {},
    ) => {
        const params: Record<string, string | number> = {};

        if (source.q.trim() !== '') {
            params.q = source.q.trim();
        }

        if (source.conference) {
            params.conference = source.conference;
        }

        if (source.division) {
            params.division = source.division;
        }

        for (const [key, value] of Object.entries(overrides)) {
            if (value === undefined || value === '') {
                delete params[key];
            } else {
                params[key] = value;
            }
        }

        return params;
    };

    const go = (
        params: Record<string, string | number>,
        action: Exclude<PendingAction, null>,
    ) => {
        if (pending !== null) {
            return;
        }

        router.get(teams.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: [
                'teams',
                'filters',
                'meta',
                'conferences',
                'divisions',
                'seasons',
                'teamOptions',
                'teamStats',
                'statsMeta',
            ],
            onStart: () => setPending(action),
            onFinish: () => setPending(null),
        });
    };

    const applyCurrent = () => {
        if (loading || !hasPendingChanges) {
            return;
        }

        go(
            requestParams({
                q: query,
                conference: conference === 'all' ? null : conference,
                division: division === 'all' ? null : division,
            }),
            'apply',
        );
    };

    const refreshCommitted = () => {
        if (loading) {
            return;
        }

        go(
            requestParams(
                {
                    q: filters.q,
                    conference: filters.conference,
                    division: filters.division,
                },
                { refresh: 1 },
            ),
            'refresh',
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (loading) {
            return;
        }

        applyCurrent();
    };

    const reset = () => {
        if (loading) {
            return;
        }

        setQuery('');
        setConference('all');
        setDivision('all');

        if (hasCommittedFilters) {
            go({}, 'reset');
        }
    };

    const statsRequestParams = (
        team: string,
        season: string,
        overrides: Record<string, string | number | undefined> = {},
    ) =>
        requestParams(
            {
                q: filters.q,
                conference: filters.conference,
                division: filters.division,
            },
            {
                team: team === '' ? undefined : Number(team),
                season: Number(season),
                ...overrides,
            },
        );

    const submitStats = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (loading || selectedTeam === '') {
            return;
        }

        go(statsRequestParams(selectedTeam, selectedSeason), 'stats');
    };

    const refreshStats = () => {
        if (loading || filters.team === null) {
            return;
        }

        go(
            statsRequestParams(String(filters.team), String(filters.season), {
                stats_refresh: 1,
            }),
            'statsRefresh',
        );
    };

    const resolvedTeamName =
        filters.team !== null
            ? (teamOptions.find((team) => team.id === filters.team)?.name ??
              null)
            : null;

    const applyDisabled = loading || !hasPendingChanges;
    const resetDisabled =
        loading ||
        (query === '' &&
            conference === 'all' &&
            division === 'all' &&
            !hasCommittedFilters);
    const activeFilterSummary = [
        committedQuery !== '' ? `search “${committedQuery}”` : null,
        filters.conference ? `${filters.conference} Conference` : null,
        filters.division ? `${filters.division} Division` : null,
    ]
        .filter(Boolean)
        .join(', ');
    const showingAnnouncement = `Showing ${teamPage.data.length} of ${teamPage.total} teams${
        activeFilterSummary ? ` for ${activeFilterSummary}` : ''
    }`;
    const statusAnnouncement =
        pending === 'apply' || pending === 'reset'
            ? 'Loading teams'
            : pending === 'stats'
              ? 'Loading team season statistics'
              : pending === 'statsRefresh'
                ? 'Refreshing team season statistics'
                : showingAnnouncement;

    return (
        <>
            <Head title="The teams: the franchises behind the competition" />

            <NarrativeHero
                eyebrow="Chapter 02 of 05 · Teams"
                title="The teams: the franchises behind the competition"
                description="The opening asked how the parts of a league fit together. Start with the organizations themselves: names, cities, codes, and logos establish identity, while conference and division labels show where each franchise sits in the league structure. That structure is the frame for the players examined next."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section aria-labelledby="team-directory-heading">
                    <div className="max-w-2xl">
                        <h2
                            id="team-directory-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                        >
                            The franchises of the NBA
                        </h2>
                        <p className="mt-3 leading-7 text-pretty text-muted-foreground">
                            Search by name, city, or code, or narrow the
                            directory by conference and division. Choose Apply
                            to update the results; each entry reports identity
                            and league placement, not performance.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <DataStatusBanner
                            meta={meta}
                            title="Team directory"
                            onRefresh={refreshCommitted}
                            refreshing={pending === 'refresh'}
                            busy={loading}
                        />

                        <form
                            onSubmit={submit}
                            aria-label="Filter teams"
                            className="grid gap-3 border-y border-border/70 bg-card/40 px-4 py-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-[minmax(0,1fr)_170px_170px_auto]"
                        >
                            <div className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                                <Label htmlFor="team-search">Search</Label>
                                <Input
                                    id="team-search"
                                    value={query}
                                    onChange={(event) =>
                                        setQuery(event.target.value)
                                    }
                                    placeholder="Name, city, or code"
                                    maxLength={60}
                                    disabled={loading}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="team-conference">
                                    Conference
                                </Label>
                                <Select
                                    value={conference}
                                    onValueChange={setConference}
                                    disabled={loading}
                                >
                                    <SelectTrigger id="team-conference">
                                        <SelectValue placeholder="All conferences" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All conferences
                                        </SelectItem>
                                        {conferences.map((item) => (
                                            <SelectItem key={item} value={item}>
                                                {item}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="team-division">Division</Label>
                                <Select
                                    value={division}
                                    onValueChange={setDivision}
                                    disabled={loading}
                                >
                                    <SelectTrigger id="team-division">
                                        <SelectValue placeholder="All divisions" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All divisions
                                        </SelectItem>
                                        {divisions.map((item) => (
                                            <SelectItem key={item} value={item}>
                                                {item}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-1">
                                <Button
                                    type="submit"
                                    disabled={applyDisabled}
                                    aria-label="Apply team filters"
                                >
                                    {pending === 'apply' ? (
                                        <Spinner />
                                    ) : (
                                        <Search
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                    )}
                                    Apply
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
                        </form>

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
                            {teamPage.data.length > 0 ? (
                                <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                                    {teamPage.data.map((team) => (
                                        <TeamCard key={team.id} team={team} />
                                    ))}
                                </div>
                            ) : (
                                <DataEmptyState
                                    icon={Building2}
                                    title="No teams to show"
                                    description={
                                        meta.status === 'ok' ||
                                        meta.status === 'empty'
                                            ? 'No NBA teams matched the current filters. Try clearing the search or filters.'
                                            : (meta.message ??
                                              'No team data is available right now. Try refreshing or clearing the filters.')
                                    }
                                    action={
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={reset}
                                            disabled={resetDisabled}
                                        >
                                            <RotateCcw
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Clear filters
                                        </Button>
                                    }
                                />
                            )}

                            <Pagination paginator={teamPage} />
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="team-stats-heading"
                    className="border-t border-border/60 pt-10"
                >
                    <div className="max-w-2xl">
                        <h2
                            id="team-stats-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                        >
                            Team season statistics
                        </h2>
                        <p className="mt-3 leading-7 text-pretty text-muted-foreground">
                            Choose an NBA team and season to load its recorded
                            season totals, shooting percentages, and standings
                            record. Values the provider does not report are
                            shown as not provided rather than estimated.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <form
                            onSubmit={submitStats}
                            aria-label="Load team season statistics"
                            className="border-y border-border/70 bg-card/40 px-4 py-4 sm:px-5"
                        >
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_220px_auto] lg:items-end">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="team-stats-team">
                                        Team
                                    </Label>
                                    <Select
                                        value={
                                            selectedTeam === ''
                                                ? undefined
                                                : selectedTeam
                                        }
                                        onValueChange={setSelectedTeam}
                                        disabled={loading}
                                    >
                                        <SelectTrigger
                                            id="team-stats-team"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Select a team" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {teamOptions.map((team) => (
                                                <SelectItem
                                                    key={team.id}
                                                    value={String(team.id)}
                                                >
                                                    {team.name}
                                                    {team.code
                                                        ? ` (${team.code})`
                                                        : ''}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <SeasonSelect
                                    id="team-stats-season"
                                    seasons={seasons}
                                    value={Number(selectedSeason)}
                                    onChange={(season) =>
                                        setSelectedSeason(String(season))
                                    }
                                    disabled={loading}
                                />

                                <div className="flex flex-wrap items-end gap-2">
                                    <Button
                                        type="submit"
                                        disabled={
                                            loading || selectedTeam === ''
                                        }
                                        aria-label="Load statistics for selected team and season"
                                        className="h-11 sm:h-10"
                                    >
                                        {pending === 'stats' ? (
                                            <Spinner />
                                        ) : (
                                            <Search
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        )}
                                        Load statistics
                                    </Button>
                                </div>
                            </div>
                        </form>

                        <DataStatusBanner
                            meta={statsMeta}
                            title="Team season statistics"
                            onRefresh={
                                filters.team !== null ? refreshStats : undefined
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
                            {teamStats ? (
                                <TeamStatsView
                                    stats={teamStats}
                                    season={teamStats.season}
                                    teamName={resolvedTeamName}
                                />
                            ) : (
                                <DataEmptyState
                                    icon={Building2}
                                    title={
                                        filters.team !== null
                                            ? 'No team statistics to show'
                                            : 'Choose a team for season statistics'
                                    }
                                    description={
                                        filters.team !== null &&
                                        (statsMeta.status === 'empty' ||
                                            statsMeta.status === 'ok')
                                            ? `No team statistics were returned for team ID ${filters.team} in ${formatSeason(filters.season)}. Try another team or season.`
                                            : filters.team !== null
                                              ? (statsMeta.message ??
                                                'Team statistics are not available for this selection. Try another team or season, or refresh.')
                                              : `Select a team and ${formatSeason(Number(selectedSeason))} season above, then choose Load statistics.`
                                    }
                                />
                            )}
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="team-context-heading"
                    className="border-t border-border/60 pt-8"
                >
                    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16">
                        <div>
                            <h2
                                id="team-context-heading"
                                className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                            >
                                Structure is the context for everything that
                                follows
                            </h2>
                            <p className="mt-6 text-sm leading-6 text-pretty text-foreground">
                                A team entry establishes identity and placement.
                                It is a starting point for context, not a
                                measure of how well a franchise is performing.
                            </p>
                        </div>
                        <div className="space-y-4 leading-7 text-pretty text-muted-foreground">
                            <p>
                                A franchise is more than a name on a schedule.
                                Its identity and its place in a conference and
                                division describe the setting in which players
                                compete and games take place.
                            </p>
                            <p>
                                Conference and division matter because they show
                                how the league organizes its teams into groups.
                                Those labels are about placement, not strength:
                                the directory does not claim that one group is
                                better than another, and it does not rank teams
                                within them.
                            </p>
                        </div>
                    </div>

                    <div className="mt-10">
                        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                            What a team entry tells you
                        </h2>

                        <ul className="mt-8 grid gap-x-8 gap-y-8 md:grid-cols-3">
                            {directoryNotes.map((area) => (
                                <li key={area.title}>
                                    <area.icon
                                        aria-hidden="true"
                                        className="size-4 text-muted-foreground"
                                    />
                                    <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-balance">
                                        {area.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-pretty text-muted-foreground">
                                        {area.description}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous chapter · Opening',
                        title: 'What makes a basketball result mean something?',
                        href: home(),
                        context:
                            'Return to the central question and five-chapter roadmap.',
                    }}
                    next={{
                        label: 'Next chapter · Players',
                        title: 'The players: the athletes behind the game',
                        href: players(),
                        context:
                            'Move from franchise structure to the individual profiles inside it.',
                    }}
                />
            </div>
        </>
    );
}
