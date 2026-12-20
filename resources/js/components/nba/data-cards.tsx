import { MapPin } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { Game, Player, Team } from '@/types';

function initials(name: string): string {
    return (
        name
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part[0])
            .slice(0, 3)
            .join('')
            .toUpperCase() || 'NBA'
    );
}

function TeamMark({
    name,
    logo,
    className,
}: {
    name: string;
    logo: string | null;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);

    if (!logo || failed) {
        return (
            <span
                aria-hidden="true"
                className={cn(
                    'flex size-12 shrink-0 items-center justify-center rounded-sm border border-border/80 bg-secondary/60 font-mono text-xs font-semibold tracking-wide text-foreground',
                    className,
                )}
            >
                {initials(name)}
            </span>
        );
    }

    return (
        <img
            src={logo}
            alt=""
            className={cn('size-12 shrink-0 object-contain', className)}
            loading="lazy"
            onError={() => setFailed(true)}
        />
    );
}

export function TeamCard({ team }: { team: Team }) {
    return (
        <article className="flex h-full flex-col">
            <div className="mb-5 flex items-start gap-4">
                <TeamMark
                    name={team.name}
                    logo={team.logo}
                    className="size-14"
                />
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg leading-tight font-semibold tracking-tight text-balance break-words">
                            {team.name}
                        </h3>
                        {team.code && (
                            <span className="shrink-0 font-mono text-sm font-semibold tracking-[0.12em] text-primary">
                                {team.code}
                            </span>
                        )}
                    </div>
                    <p className="mt-1 text-sm leading-5 break-words text-muted-foreground">
                        {team.city ?? team.nickname ?? 'NBA franchise'}
                    </p>
                </div>
            </div>

            <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-border/70 pt-4">
                <div>
                    <dt className="text-xs text-muted-foreground">
                        Conference
                    </dt>
                    <dd className="mt-1 text-sm font-medium">
                        {team.conference ?? 'Not provided'}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs text-muted-foreground">Division</dt>
                    <dd className="mt-1 text-sm font-medium">
                        {team.division ?? 'Not provided'}
                    </dd>
                </div>
            </dl>
        </article>
    );
}

function Detail({
    label,
    value,
    className,
}: {
    label: string;
    value: string | null;
    className?: string;
}) {
    return (
        <div className={className}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium break-words">
                {value ?? (
                    <span className="font-normal text-muted-foreground">
                        Not provided
                    </span>
                )}
            </dd>
        </div>
    );
}

export function PlayerCard({
    player,
    action,
}: {
    player: Player;
    action?: ReactNode;
}) {
    const teamLabel =
        player.team_name ??
        (player.team_id !== null ? `Team ID ${player.team_id}` : null);

    return (
        <article className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                        Player ID {player.id}
                    </p>
                    <h3 className="mt-1 font-display text-2xl leading-tight font-semibold tracking-tight text-balance break-words">
                        {player.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 break-words text-muted-foreground">
                        {[player.position, teamLabel, player.affiliation]
                            .filter(Boolean)
                            .join(' · ') || 'Profile details'}
                    </p>
                </div>
                <div className="shrink-0 text-right">
                    {player.jersey ? (
                        <span className="font-display text-4xl leading-none font-semibold tracking-tight text-primary tabular-nums">
                            #{player.jersey}
                        </span>
                    ) : (
                        <span
                            aria-hidden="true"
                            className="font-mono text-sm tracking-[0.12em] text-muted-foreground"
                        >
                            {initials(player.name)}
                        </span>
                    )}
                </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                <Detail label="Birth date" value={player.birth_date} />
                <Detail label="Country" value={player.birth_country} />
                <Detail label="Height" value={player.height} />
                <Detail label="Weight" value={player.weight} />
                <Detail
                    label="College"
                    value={player.college}
                    className="col-span-2"
                />
                <Detail
                    label="NBA start"
                    value={
                        player.nba_start !== null
                            ? String(player.nba_start)
                            : null
                    }
                />
                <Detail
                    label="Pro seasons"
                    value={
                        player.nba_pro !== null ? String(player.nba_pro) : null
                    }
                />
            </dl>

            {action && (
                <div className="mt-5 border-t border-border/60 pt-4">
                    {action}
                </div>
            )}
        </article>
    );
}

function GameTeam({
    name,
    logo,
    points,
    winner,
    showScore,
    alignRight = false,
}: {
    name: string;
    logo: string | null;
    points: number | null;
    winner: boolean;
    showScore: boolean;
    alignRight?: boolean;
}) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-col items-center gap-2 text-center',
                alignRight && 'sm:items-end sm:text-right',
            )}
        >
            <TeamMark name={name} logo={logo} className="size-10" />
            <div className="max-w-full min-w-0">
                <p
                    className={cn(
                        'text-sm break-words',
                        winner
                            ? 'font-semibold text-foreground'
                            : 'text-muted-foreground',
                    )}
                >
                    {name}
                    {winner && <span className="sr-only"> (winner)</span>}
                </p>
                {showScore && (
                    <p
                        className={cn(
                            'mt-1 font-display text-3xl leading-none font-semibold tabular-nums sm:text-4xl',
                            winner ? 'text-primary' : 'text-foreground',
                        )}
                    >
                        {points ?? '–'}
                    </p>
                )}
            </div>
        </div>
    );
}

function formatGameDate(value: string | null): string | null {
    if (!value) {
        return null;
    }

    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

    if (dateOnly) {
        const [, year, month, day] = dateOnly;
        const localDate = new Date(
            Number(year),
            Number(month) - 1,
            Number(day),
        );

        if (!Number.isNaN(localDate.getTime())) {
            return localDate.toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
            });
        }
    }

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
}

export function GameCard({ game }: { game: Game }) {
    const homePoints = game.home_points;
    const visitorsPoints = game.visitors_points;
    const hasScore = homePoints !== null || visitorsPoints !== null;
    const homeWon =
        homePoints !== null &&
        visitorsPoints !== null &&
        homePoints > visitorsPoints;
    const visitorsWon =
        homePoints !== null &&
        visitorsPoints !== null &&
        visitorsPoints > homePoints;
    const displayDate = formatGameDate(game.date);
    const schedule = [displayDate, game.time].filter(Boolean).join(' · ');
    const statusLabel = game.status_long ?? game.stage ?? 'Scheduled';
    const statusDetail =
        game.status_short && game.status_short !== statusLabel
            ? game.status_short
            : null;

    return (
        <article className="flex h-full flex-col border border-border/70 bg-card">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border/70 px-4 py-3 sm:px-5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-mono text-xs font-semibold text-foreground">
                        {statusLabel}
                    </span>
                    {statusDetail && (
                        <span className="font-mono text-xs text-muted-foreground">
                            {statusDetail}
                        </span>
                    )}
                    {game.status_timer && (
                        <span className="font-mono text-xs font-medium text-primary tabular-nums">
                            {game.status_timer}
                        </span>
                    )}
                </div>
                {schedule ? (
                    <time
                        dateTime={game.date ?? undefined}
                        className="font-mono text-xs text-muted-foreground"
                    >
                        {schedule}
                    </time>
                ) : (
                    <span className="font-mono text-xs text-muted-foreground">
                        Date not provided
                    </span>
                )}
            </div>

            <div className="flex-1 px-4 py-5 sm:px-5">
                <div
                    role="group"
                    aria-label={`${game.visitors_name} versus ${game.home_name}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3"
                >
                    <GameTeam
                        name={game.visitors_name}
                        logo={game.visitors_logo}
                        points={visitorsPoints}
                        winner={visitorsWon}
                        showScore={hasScore}
                    />
                    <span
                        aria-hidden="true"
                        className="font-mono text-xs text-muted-foreground"
                    >
                        vs
                    </span>
                    <GameTeam
                        name={game.home_name}
                        logo={game.home_logo}
                        points={homePoints}
                        winner={homeWon}
                        showScore={hasScore}
                        alignRight
                    />
                </div>
            </div>

            <p className="mt-auto flex items-start gap-2 border-t border-border/60 px-4 py-3 text-xs leading-5 text-muted-foreground sm:px-5">
                <MapPin
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                />
                <span className="min-w-0 break-words">
                    {[game.arena, game.city].filter(Boolean).join(' · ') ||
                        'Venue not provided'}
                </span>
            </p>
        </article>
    );
}
