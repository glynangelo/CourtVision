import { Head, router } from '@inertiajs/react';
import {
    Activity,
    ClipboardList,
    RotateCcw,
    Search,
    Target,
    UserSearch,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { PlayerCard } from '@/components/nba/data-cards';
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
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { games, players, teams } from '@/routes';
import type { NbaMeta, Paginated, Player } from '@/types';

const focusAreas = [
    {
        icon: Users,
        title: 'Player profiles',
        description:
            'Names, physical details, experience, and positions help turn a roster list into a set of recognizable athletes with distinct backgrounds.',
    },
    {
        icon: Target,
        title: 'Roles & responsibilities',
        description:
            'Basketball depends on different skills working together. Position and role give us a lens for understanding how a player fits into a team.',
    },
    {
        icon: Activity,
        title: 'Performance context',
        description:
            'Verified profile details are loaded on demand. Missing fields are shown honestly instead of being filled with invented statistics.',
    },
];

type Props = {
    players: Paginated<Player>;
    filters: {
        q: string;
        id: number | null;
        refresh: boolean;
    };
    meta: NbaMeta;
    hasQuery: boolean;
};

export default function NbaPlayers({
    players: playerPage,
    filters,
    meta,
    hasQuery,
}: Props) {
    const [query, setQuery] = useState(filters.q ?? '');
    const [playerId, setPlayerId] = useState(
        filters.id !== null ? String(filters.id) : '',
    );
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setQuery(filters.q ?? '');
        setPlayerId(filters.id !== null ? String(filters.id) : '');
    }, [filters.q, filters.id]);

    const activeParams = (): Record<string, string | number> => {
        if (playerId.trim() !== '') {
            return { id: playerId.trim() };
        }

        if (query.trim() !== '') {
            return { q: query.trim() };
        }

        return {};
    };

    const visit = (overrides: { refresh?: number } = {}) => {
        const params: Record<string, string | number> = activeParams();

        if (overrides.refresh !== undefined) {
            params.refresh = overrides.refresh;
        }

        router.get(players.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: ['players', 'filters', 'meta', 'hasQuery'],
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (playerId.trim() === '' && query.trim() === '') {
            reset();
            return;
        }

        visit();
    };

    const reset = () => {
        setQuery('');
        setPlayerId('');

        router.get(
            players.url(),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                only: ['players', 'filters', 'meta', 'hasQuery'],
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };

    const canRefresh =
        hasQuery || playerId.trim() !== '' || query.trim() !== '';

    return (
        <>
            <Head title="The Players: The Athletes Behind the Game" />

            <NarrativeHero
                eyebrow="Section 02 - Players"
                title="The Players: The Athletes Behind the Game"
                description="Teams set the stage, but players make the action. Behind every possession are athletes with different roles, skills, and responsibilities, all operating inside the context of a team."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            From organizations to individuals
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            The athletes inside the system
                        </h2>
                    </div>
                    <div className="space-y-4 leading-7 text-muted-foreground">
                        <p>
                            A roster is not simply a list of names. Each player
                            brings a position, a role, and a path into the
                            league. Understanding those details helps explain
                            why players are asked to do different jobs on the
                            floor.
                        </p>
                        <p>
                            In this chapter, the team perspective remains
                            visible. A player&apos;s contribution is best
                            understood alongside the organization and system
                            that surround them.
                        </p>
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <ClipboardList className="size-4 text-primary" />
                            <span>
                                Next, see how player and team performance meet
                                in the game itself.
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
                            Three dimensions of the athlete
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
                            Player lookup
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            Search verified player profiles
                        </h2>
                        <p className="mt-3 leading-7 text-muted-foreground">
                            Nothing is requested from the provider until you
                            submit a lookup. Profiles and search results are
                            cached for 24 hours, and missing details such as a
                            photo are shown as unavailable rather than filled
                            in.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <DataStatusBanner
                            meta={meta}
                            title="Players data"
                            onRefresh={
                                canRefresh
                                    ? () => visit({ refresh: 1 })
                                    : undefined
                            }
                            refreshing={loading}
                        />

                        <form
                            onSubmit={submit}
                            className="grid gap-3 rounded-xl border border-border/70 bg-card/60 p-4 md:grid-cols-[minmax(0,1fr)_180px_auto]"
                        >
                            <div className="grid gap-1.5">
                                <Label htmlFor="player-search">
                                    Player name
                                </Label>
                                <Input
                                    id="player-search"
                                    value={query}
                                    onChange={(event) =>
                                        setQuery(event.target.value)
                                    }
                                    placeholder="e.g. LeBron James"
                                    maxLength={60}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="player-id">
                                    Or provider player ID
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
                                />
                            </div>

                            <div className="flex items-end gap-2">
                                <Button type="submit" disabled={loading}>
                                    {loading ? (
                                        <Spinner />
                                    ) : (
                                        <Search className="size-4" />
                                    )}
                                    Look up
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

                        <p className="text-xs leading-5 text-muted-foreground">
                            The player ID takes precedence when both fields are
                            filled. Cached profiles are served without using a
                            provider request.
                        </p>

                        {playerPage.data.length > 0 ? (
                            <div
                                className={cn(
                                    'grid gap-4 sm:grid-cols-2 lg:grid-cols-3',
                                    loading && 'opacity-60',
                                )}
                            >
                                {playerPage.data.map((player) => (
                                    <PlayerCard
                                        key={player.id}
                                        player={player}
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
                                    meta.message ??
                                    (hasQuery
                                        ? 'No player matched this lookup. Try a different name or provider ID.'
                                        : 'Use the lookup form above to load verified profile data from the server-side provider integration.')
                                }
                            />
                        )}

                        <Pagination paginator={playerPage} />
                    </div>
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous section',
                        title: 'The Teams: Understanding the Competition',
                        href: teams(),
                    }}
                    next={{
                        label: 'Next section',
                        title: 'The Games: Where Performance Becomes Results',
                        href: games(),
                    }}
                />
            </div>
        </>
    );
}
