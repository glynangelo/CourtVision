import { Head, router } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarDays,
    Clock,
    Layers,
    Search,
    TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { GameCard } from '@/components/nba/data-cards';
import { DataEmptyState, DataStatusBanner } from '@/components/nba/data-status';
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
import { conclusion, games, players } from '@/routes';
import type { Game, NbaMeta } from '@/types';

const focusAreas = [
    {
        icon: CalendarDays,
        title: 'Matchups & results',
        description:
            'Games connect two teams and their players in a single event. Date-based listings show who played, when, and how the scoreboard settled.',
    },
    {
        icon: Clock,
        title: 'Game state & timeline',
        description:
            'Status, periods, and arena details provide the structure around a result. They remind us that a final score is the end of a process, not an isolated event.',
    },
    {
        icon: TrendingUp,
        title: 'Patterns over time',
        description:
            'Historical dates are only shown when the active provider plan allows them. The interface explains plan limits instead of inventing trends.',
    },
];

type Props = {
    games: Game[];
    date: string;
    meta: NbaMeta;
};

export default function NbaGames({ games: gameList, date, meta }: Props) {
    const [selectedDate, setSelectedDate] = useState(date);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setSelectedDate(date);
    }, [date]);

    const visit = (nextDate: string, refresh = false) => {
        const params: Record<string, string | number> = { date: nextDate };

        if (refresh) {
            params.refresh = 1;
        }

        router.get(games.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: ['games', 'date', 'meta'],
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (selectedDate !== '') {
            visit(selectedDate);
        }
    };

    const today = () => {
        const value = new Date().toISOString().slice(0, 10);
        setSelectedDate(value);
        visit(value);
    };

    return (
        <>
            <Head title="The Games: Where Performance Becomes Results" />

            <NarrativeHero
                eyebrow="Section 03 - Games"
                title="The Games: Where Performance Becomes Results"
                description="Teams provide structure and players provide execution, but the game is where both are tested. Every matchup turns preparation, roles, and decisions into a result that can be examined."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            Where the story meets the scoreboard
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            The game as the meeting point
                        </h2>
                    </div>
                    <div className="space-y-4 leading-7 text-muted-foreground">
                        <p>
                            A single game connects everything that comes before
                            it: the identity and structure of two teams, the
                            roles of the players on the floor, and the decisions
                            made possession by possession.
                        </p>
                        <p>
                            CourtVision presents game data with the same
                            discipline as the earlier chapters. Availability
                            follows the verified API plan, so the interface is
                            clear about what is live, what is cached, and what
                            the current plan cannot access.
                        </p>
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <Layers className="size-4 text-primary" />
                            <span>
                                Next, bring teams, players, and games together
                                in the conclusion.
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
                            Three ways to read a game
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
                            Scoreboard by date
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            Games, scores, and status
                        </h2>
                        <p className="mt-3 leading-7 text-muted-foreground">
                            Games are requested only for the date you choose.
                            Today&apos;s slate is cached for 5 minutes; past
                            dates are cached for 7 days when the provider plan
                            permits access. Historical dates outside the plan
                            window are reported clearly.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <DataStatusBanner
                            meta={meta}
                            title="Games data"
                            onRefresh={() => visit(selectedDate, true)}
                            refreshing={loading}
                        />

                        <form
                            onSubmit={submit}
                            className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card/60 p-4 sm:flex-row sm:items-end"
                        >
                            <div className="grid flex-1 gap-1.5">
                                <Label htmlFor="game-date">Game date</Label>
                                <Input
                                    id="game-date"
                                    type="date"
                                    value={selectedDate}
                                    onChange={(event) =>
                                        setSelectedDate(event.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="flex flex-wrap items-end gap-2">
                                <Button type="submit" disabled={loading}>
                                    {loading ? (
                                        <Spinner />
                                    ) : (
                                        <Search className="size-4" />
                                    )}
                                    Load games
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={today}
                                    disabled={loading}
                                >
                                    <CalendarDays className="size-4" />
                                    Today
                                </Button>
                            </div>
                        </form>

                        {meta.status === 'unsupported' && (
                            <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-6 text-amber-800 dark:text-amber-200">
                                <AlertTriangle className="mt-1 size-4 shrink-0" />
                                <div>
                                    <p className="font-medium">
                                        This date is outside the accessible
                                        window for the current plan.
                                    </p>
                                    <p className="mt-1">
                                        The provider rejected this historical
                                        date. Choose a recent date that falls
                                        within the free plan&apos;s allowed
                                        range.
                                    </p>
                                </div>
                            </div>
                        )}

                        {gameList.length > 0 ? (
                            <div
                                className={cn(
                                    'grid gap-4 md:grid-cols-2',
                                    loading && 'opacity-60',
                                )}
                            >
                                {gameList.map((game) => (
                                    <GameCard key={game.id} game={game} />
                                ))}
                            </div>
                        ) : (
                            <DataEmptyState
                                icon={CalendarDays}
                                title={
                                    meta.status === 'unsupported'
                                        ? 'This date is unavailable'
                                        : 'No games for this date'
                                }
                                description={
                                    meta.message ??
                                    'The provider returned no games for the selected date. Try another date.'
                                }
                            />
                        )}
                    </div>
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous section',
                        title: 'The Players: The Athletes Behind the Game',
                        href: players(),
                    }}
                    next={{
                        label: 'Next section',
                        title: 'Understanding the Bigger Picture',
                        href: conclusion(),
                    }}
                />
            </div>
        </>
    );
}
