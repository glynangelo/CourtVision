import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
                className={cn(
                    'flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/12 font-display text-sm font-semibold text-primary ring-1 ring-primary/20',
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
            alt={`${name} logo`}
            className={cn('size-12 shrink-0 object-contain', className)}
            loading="lazy"
            onError={() => setFailed(true)}
        />
    );
}

export function TeamCard({ team }: { team: Team }) {
    return (
        <Card className="h-full border-border/70 bg-card/70 shadow-none transition-colors hover:border-primary/45">
            <CardContent className="flex h-full flex-col gap-4">
                <div className="flex items-start gap-3">
                    <TeamMark name={team.name} logo={team.logo} />
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate font-medium">
                                {team.name}
                            </h3>
                            {team.code && (
                                <Badge
                                    variant="outline"
                                    className="font-mono text-[10px]"
                                >
                                    {team.code}
                                </Badge>
                            )}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {team.city ?? team.nickname ?? 'NBA franchise'}
                        </p>
                    </div>
                </div>

                <div className="mt-auto flex flex-wrap gap-2">
                    {team.conference && (
                        <Badge variant="secondary" className="font-normal">
                            {team.conference} Conference
                        </Badge>
                    )}
                    {team.division && (
                        <Badge variant="outline" className="font-normal">
                            {team.division} Division
                        </Badge>
                    )}
                </div>
            </CardContent>
        </Card>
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
            <dd className="mt-0.5 text-sm font-medium">
                {value ?? (
                    <span className="font-normal text-muted-foreground">
                        Not provided
                    </span>
                )}
            </dd>
        </div>
    );
}

export function PlayerCard({ player }: { player: Player }) {
    const teamLabel =
        player.team_name ??
        (player.team_id !== null ? `Team ID ${player.team_id}` : null);

    return (
        <Card className="h-full border-border/70 bg-card/70 shadow-none transition-colors hover:border-primary/45">
            <CardContent className="flex h-full flex-col gap-5">
                <div className="flex items-start gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/12 font-display text-sm font-semibold text-primary ring-1 ring-primary/20">
                        {initials(player.name)}
                    </span>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-medium">{player.name}</h3>
                            {player.jersey && (
                                <Badge
                                    variant="secondary"
                                    className="font-normal"
                                >
                                    #{player.jersey}
                                </Badge>
                            )}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {[player.position, teamLabel, player.affiliation]
                                .filter(Boolean)
                                .join(' · ') || 'Profile details'}
                        </p>
                    </div>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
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
                            player.nba_pro !== null
                                ? String(player.nba_pro)
                                : null
                        }
                    />
                </dl>
            </CardContent>
        </Card>
    );
}

function GameTeam({
    name,
    logo,
    points,
    winner,
    alignRight = false,
}: {
    name: string;
    logo: string | null;
    points: number | null;
    winner: boolean;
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
            <div className="min-w-0">
                <p
                    className={cn(
                        'truncate text-sm',
                        winner
                            ? 'font-semibold text-foreground'
                            : 'text-muted-foreground',
                    )}
                >
                    {name}
                </p>
                <p
                    className={cn(
                        'mt-0.5 font-display text-2xl font-semibold tabular-nums',
                        winner ? 'text-primary' : 'text-foreground',
                    )}
                >
                    {points ?? '–'}
                </p>
            </div>
        </div>
    );
}

export function GameCard({ game }: { game: Game }) {
    const homePoints = game.home_points;
    const visitorsPoints = game.visitors_points;
    const homeWon =
        homePoints !== null &&
        visitorsPoints !== null &&
        homePoints > visitorsPoints;
    const visitorsWon =
        homePoints !== null &&
        visitorsPoints !== null &&
        visitorsPoints > homePoints;

    return (
        <Card className="h-full border-border/70 bg-card/70 shadow-none transition-colors hover:border-primary/45">
            <CardContent className="flex h-full flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline" className="font-normal">
                        {game.status_long ?? game.stage ?? 'Scheduled'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                        {[game.date, game.time].filter(Boolean).join(' · ') ||
                            'Date not provided'}
                    </span>
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
                    <GameTeam
                        name={game.visitors_name}
                        logo={game.visitors_logo}
                        points={game.visitors_points}
                        winner={visitorsWon}
                    />
                    <span className="text-xs font-medium text-muted-foreground">
                        vs
                    </span>
                    <GameTeam
                        name={game.home_name}
                        logo={game.home_logo}
                        points={game.home_points}
                        winner={homeWon}
                        alignRight
                    />
                </div>

                <p className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" />
                    {[game.arena, game.city].filter(Boolean).join(' · ') ||
                        'Venue not provided'}
                </p>
            </CardContent>
        </Card>
    );
}
