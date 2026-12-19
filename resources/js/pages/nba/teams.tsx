import { Head, router } from '@inertiajs/react';
import {
    Building2,
    Layers,
    Map,
    RotateCcw,
    Search,
    TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { TeamCard } from '@/components/nba/data-cards';
import {
    DataEmptyState,
    DataStatusBanner,
    Pagination,
} from '@/components/nba/data-status';
import {
    InsightCard,
    NarrativeHero,
    SectionPager,
} from '@/components/nba/narrative-ui';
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
import { cn } from '@/lib/utils';
import { home, players, teams } from '@/routes';
import type { NbaMeta, Paginated, Team } from '@/types';

const focusAreas = [
    {
        icon: Building2,
        title: 'Franchise identity',
        description:
            'Team names, codes, cities, and visual marks give every organization a recognizable identity before a single possession is played.',
    },
    {
        icon: Map,
        title: 'Conference & division context',
        description:
            'The league is organized into conferences and divisions. That structure shapes rivalries, schedules, and the path through a season.',
    },
    {
        icon: TrendingUp,
        title: 'Team performance profile',
        description:
            'Team data is loaded through the Laravel backend, cached for 24 hours, and kept honest about when the provider is unavailable.',
    },
];

type Props = {
    teams: Paginated<Team>;
    filters: {
        q: string;
        conference: string | null;
        division: string | null;
        refresh: boolean;
    };
    conferences: string[];
    divisions: string[];
    meta: NbaMeta;
};

export default function NbaTeams({
    teams: teamPage,
    filters,
    conferences,
    divisions,
    meta,
}: Props) {
    const [query, setQuery] = useState(filters.q ?? '');
    const [conference, setConference] = useState(filters.conference ?? 'all');
    const [division, setDivision] = useState(filters.division ?? 'all');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setQuery(filters.q ?? '');
        setConference(filters.conference ?? 'all');
        setDivision(filters.division ?? 'all');
    }, [filters.q, filters.conference, filters.division]);

    const visit = (
        overrides: Record<string, string | number | undefined> = {},
    ) => {
        const params: Record<string, string | number> = {};

        if (query.trim() !== '') {
            params.q = query.trim();
        }

        if (conference !== 'all') {
            params.conference = conference;
        }

        if (division !== 'all') {
            params.division = division;
        }

        for (const [key, value] of Object.entries(overrides)) {
            if (value === undefined || value === '') {
                delete params[key];
            } else {
                params[key] = value;
            }
        }

        router.get(teams.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: ['teams', 'filters', 'meta'],
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        visit();
    };

    const reset = () => {
        setQuery('');
        setConference('all');
        setDivision('all');

        router.get(
            teams.url(),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                only: ['teams', 'filters', 'meta'],
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };

    return (
        <>
            <Head title="The Teams: Understanding the Competition" />

            <NarrativeHero
                eyebrow="Section 01 - Teams"
                title="The Teams: Understanding the Competition"
                description="Every game starts with an organization. Before we look at individual players or final scores, we need to understand who is competing, and the structure that frames the contest."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            Why teams come first
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            The context behind every matchup
                        </h2>
                    </div>
                    <div className="space-y-4 leading-7 text-muted-foreground">
                        <p>
                            A team is more than a name on a schedule. It is a
                            franchise with a history, a home city, a visual
                            identity, and a place in the league&apos;s
                            conference and division structure.
                        </p>
                        <p>
                            Starting here gives the rest of the narrative its
                            footing. Once we know the organizations, the roles
                            of players and the outcomes of games become easier
                            to read in context.
                        </p>
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <Layers className="size-4 text-primary" />
                            <span>
                                Next, follow the chapter into the athletes who
                                execute the game plan.
                            </span>
                        </div>
                    </div>
                </section>

                <section>
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            What this chapter will examine
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            Three ways to look at a franchise
                        </h2>
                    </div>

                    <div className="mt-8 grid gap-5 md:grid-cols-3">
                        {focusAreas.map((area) => (
                            <InsightCard
                                key={area.title}
                                icon={area.icon}
                                title={area.title}
                                description={area.description}
                            />
                        ))}
                    </div>
                </section>

                <section>
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            Live team directory
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            The franchises of the NBA
                        </h2>
                        <p className="mt-3 leading-7 text-muted-foreground">
                            Only teams flagged by the provider as NBA franchises
                            are shown. The list is cached for 24 hours, while
                            searches, conference filters, and pages are handled
                            on the server without extra provider requests.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <DataStatusBanner
                            meta={meta}
                            title="Teams data"
                            onRefresh={() => visit({ refresh: 1 })}
                            refreshing={loading}
                        />

                        <form
                            onSubmit={submit}
                            className="grid gap-3 rounded-xl border border-border/70 bg-card/60 p-4 md:grid-cols-[minmax(0,1fr)_170px_170px_auto]"
                        >
                            <div className="grid gap-1.5">
                                <Label htmlFor="team-search">Search</Label>
                                <Input
                                    id="team-search"
                                    value={query}
                                    onChange={(event) =>
                                        setQuery(event.target.value)
                                    }
                                    placeholder="Name, city, or code"
                                    maxLength={60}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="team-conference">
                                    Conference
                                </Label>
                                <Select
                                    value={conference}
                                    onValueChange={setConference}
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

                            <div className="flex items-end gap-2">
                                <Button type="submit" disabled={loading}>
                                    {loading ? (
                                        <Spinner />
                                    ) : (
                                        <Search className="size-4" />
                                    )}
                                    Apply
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={reset}
                                    disabled={loading}
                                >
                                    <RotateCcw className="size-4" />
                                    Reset
                                </Button>
                            </div>
                        </form>

                        {teamPage.data.length > 0 ? (
                            <div
                                className={cn(
                                    'grid gap-4 sm:grid-cols-2 lg:grid-cols-3',
                                    loading && 'opacity-60',
                                )}
                            >
                                {teamPage.data.map((team) => (
                                    <TeamCard key={team.id} team={team} />
                                ))}
                            </div>
                        ) : (
                            <DataEmptyState
                                icon={Building2}
                                title="No teams to show"
                                description={
                                    meta.message ??
                                    'No NBA teams matched the current filters. Try clearing the search or filters.'
                                }
                                action={
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={reset}
                                    >
                                        <RotateCcw className="size-4" />
                                        Clear filters
                                    </Button>
                                }
                            />
                        )}

                        <Pagination paginator={teamPage} />
                    </div>
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous',
                        title: 'Inside the NBA',
                        href: home(),
                    }}
                    next={{
                        label: 'Next section',
                        title: 'The Players: The Athletes Behind the Game',
                        href: players(),
                    }}
                />
            </div>
        </>
    );
}
