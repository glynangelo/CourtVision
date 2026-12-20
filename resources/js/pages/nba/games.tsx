import { Head, router } from '@inertiajs/react';
import { AlertTriangle, CalendarClock, CalendarDays } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { GameCard } from '@/components/nba/data-cards';
import { DataEmptyState, DataStatusBanner } from '@/components/nba/data-status';
import { NarrativeHero, SectionPager } from '@/components/nba/narrative-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { conclusion, games, players } from '@/routes';
import type { Game, NbaMeta } from '@/types';

const gameGuide = [
    {
        title: 'Date and time',
        description:
            'The selected date defines the board, and each entry shows its scheduled date and time when the data provides them.',
    },
    {
        title: 'Teams',
        description:
            'Visiting and home team names frame the matchup. Logos appear when available, and the higher recorded score is marked only when both scores are present.',
    },
    {
        title: 'Score',
        description:
            'Points appear when the league data includes them. Missing scores are left out or shown as a dash, never filled in with a guessed result.',
    },
    {
        title: 'Status and venue',
        description:
            'Status text, any short detail or timer, and the venue line describe the state and setting of the game; missing venue details are labeled as not provided.',
    },
];

type Props = {
    games: Game[];
    date: string;
    meta: NbaMeta;
};

type PendingAction = 'apply' | 'refresh' | 'today' | null;

function formatBoardDate(value: string): string {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (dateOnly) {
        const [, year, month, day] = dateOnly;
        const localDate = new Date(
            Number(year),
            Number(month) - 1,
            Number(day),
        );

        if (!Number.isNaN(localDate.getTime())) {
            return localDate.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
            });
        }
    }

    return value;
}

export default function NbaGames({ games: gameList, date, meta }: Props) {
    const [selectedDate, setSelectedDate] = useState(date);
    const [pending, setPending] = useState<PendingAction>(null);
    const loading = pending !== null;
    const todayDate = new Date().toISOString().slice(0, 10);
    const hasPendingChanges = selectedDate !== date;

    useEffect(() => {
        setSelectedDate(date);
    }, [date]);

    const visit = (
        nextDate: string,
        action: Exclude<PendingAction, null>,
        refresh = false,
    ) => {
        if (pending !== null) {
            return;
        }

        const params: Record<string, string | number> = {};

        if (nextDate !== '') {
            params.date = nextDate;
        }

        if (refresh) {
            params.refresh = 1;
        }

        router.get(games.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: ['games', 'date', 'meta'],
            onStart: () => setPending(action),
            onFinish: () => setPending(null),
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (loading || selectedDate === '' || !hasPendingChanges) {
            return;
        }

        visit(selectedDate, 'apply');
    };

    const today = () => {
        if (loading) {
            return;
        }

        setSelectedDate(todayDate);

        if (todayDate !== date) {
            visit(todayDate, 'today');
        }
    };

    const refreshCommitted = () => {
        if (loading) {
            return;
        }

        visit(date, 'refresh', true);
    };

    const loadDisabled = loading || selectedDate === '' || !hasPendingChanges;
    const todayDisabled =
        loading || (selectedDate === todayDate && todayDate === date);
    const showingAnnouncement =
        gameList.length === 0
            ? `No games for ${date}`
            : `Showing ${gameList.length} ${
                  gameList.length === 1 ? 'game' : 'games'
              } for ${date}`;
    const statusAnnouncement =
        pending === 'apply' || pending === 'today'
            ? 'Loading games'
            : showingAnnouncement;

    return (
        <>
            <Head title="The games: where performance meets the scoreboard" />

            <NarrativeHero
                eyebrow="Chapter 04 of 05 · Games"
                title="The games: where performance meets the scoreboard"
                description="Teams provide the structure and players provide the profiles; a game is where both meet on the calendar. Choose a date to see the matchups, the score when points are available, and the status recorded for each game. These dated entries are the last layer before the conclusion brings the narrative together."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section aria-labelledby="games-board-heading">
                    <div className="max-w-2xl">
                        <h2
                            id="games-board-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                        >
                            Games, scores, and status
                        </h2>
                        <p className="mt-3 leading-7 text-pretty text-muted-foreground">
                            Choose a date to load the games listed for that day.
                            Each entry shows the matchup, the recorded status,
                            the venue when provided, and scores only when the
                            data includes them.
                        </p>
                    </div>

                    <div className="mt-8 space-y-5">
                        <form
                            onSubmit={submit}
                            aria-label="Load games by date"
                            className="border-y border-border/70 bg-card/40 px-4 py-4 sm:px-5"
                        >
                            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                                <div className="grid min-w-0 gap-1.5">
                                    <Label htmlFor="game-date">Game date</Label>
                                    <Input
                                        id="game-date"
                                        type="date"
                                        value={selectedDate}
                                        onChange={(event) =>
                                            setSelectedDate(event.target.value)
                                        }
                                        required
                                        disabled={loading}
                                        className="h-11 w-full min-w-0 text-base sm:h-10 sm:text-sm"
                                    />
                                </div>

                                <div className="flex flex-wrap items-end gap-2">
                                    <Button
                                        type="submit"
                                        disabled={loadDisabled}
                                        aria-label="Load games for selected date"
                                        className="h-11 sm:h-10"
                                    >
                                        {pending === 'apply' ? (
                                            <Spinner />
                                        ) : (
                                            <CalendarDays
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        )}
                                        Load games
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={today}
                                        disabled={todayDisabled}
                                        className="h-11 sm:h-10"
                                    >
                                        {pending === 'today' ? (
                                            <Spinner />
                                        ) : (
                                            <CalendarClock
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        )}
                                        Today
                                    </Button>
                                </div>
                            </div>
                        </form>

                        {meta.status === 'unsupported' && (
                            <div
                                role="note"
                                className="flex items-start gap-3 border-y border-amber-500/40 bg-amber-500/10 px-4 py-4 text-sm leading-6 text-amber-900 sm:px-5 dark:text-amber-100"
                            >
                                <AlertTriangle
                                    aria-hidden="true"
                                    className="mt-1 size-4 shrink-0"
                                />
                                <div>
                                    <p className="font-medium">
                                        This date is outside the range currently
                                        available.
                                    </p>
                                    <p className="mt-1">
                                        Try a more recent date. Older game
                                        results may not be accessible.
                                    </p>
                                </div>
                            </div>
                        )}

                        <DataStatusBanner
                            meta={meta}
                            title="Games by date"
                            onRefresh={refreshCommitted}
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
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border/70 pb-3">
                                <h3 className="font-display text-xl font-semibold tracking-tight text-balance">
                                    {formatBoardDate(date)}
                                </h3>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {gameList.length}{' '}
                                    {gameList.length === 1 ? 'game' : 'games'}
                                </span>
                            </div>

                            {gameList.length > 0 ? (
                                <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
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
                                        meta.status === 'ok' ||
                                        meta.status === 'empty'
                                            ? 'There are no games listed for the selected date. Try another date.'
                                            : (meta.message ??
                                              'No game data is available for this date. Try another date or refresh.')
                                    }
                                />
                            )}
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="games-context-heading"
                    className="border-t border-border/60 pt-8"
                >
                    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16">
                        <div>
                            <h2
                                id="games-context-heading"
                                className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                            >
                                A game puts teams and players on the same date
                            </h2>
                            <p className="mt-6 text-sm leading-6 text-pretty text-foreground">
                                A dated game entry is a snapshot of one matchup:
                                teams, score when recorded, status, and venue.
                                It is evidence to read alongside team and player
                                context, not a forecast.
                            </p>
                        </div>
                        <div className="space-y-4 leading-7 text-pretty text-muted-foreground">
                            <p>
                                The Teams chapter established who competes and
                                how franchises are grouped; the Players chapter
                                turned to the individuals inside those
                                organizations. A game brings both together on a
                                specific date, where the matchup, the score when
                                available, and the game status record what
                                happened or what is scheduled.
                            </p>
                            <p>
                                The scoreboard is organized around the date you
                                choose because game data is tied to a day. Dates
                                do not always return the same level of detail: a
                                score may be missing, a venue may be blank, or
                                an older date may be unavailable. The card keeps
                                missing scores and venue or date details visible
                                instead of filling them in.
                            </p>
                        </div>
                    </div>

                    <div className="mt-10">
                        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                            What each game entry records
                        </h2>

                        <ul className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                            {gameGuide.map((item) => (
                                <li key={item.title}>
                                    <h3 className="font-display text-xl font-semibold tracking-tight text-balance">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-pretty text-muted-foreground">
                                        {item.description}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous chapter · Players',
                        title: 'The players: the athletes behind the game',
                        href: players(),
                        context:
                            'Return to the player lookup and individual profiles.',
                    }}
                    next={{
                        label: 'Next chapter · Conclusion',
                        title: 'Understanding the bigger picture',
                        href: conclusion(),
                        context:
                            'See what the three layers can and cannot show together.',
                    }}
                />
            </div>
        </>
    );
}
