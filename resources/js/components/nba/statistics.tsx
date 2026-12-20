import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatSeason } from '@/lib/nba';
import { cn } from '@/lib/utils';
import type { PlayerSeasonStats, TeamSeasonStats } from '@/types';

export function SeasonSelect({
    id,
    seasons,
    value,
    onChange,
    disabled = false,
}: {
    id: string;
    seasons: number[];
    value: number;
    onChange: (season: number) => void;
    disabled?: boolean;
}) {
    const options = seasons.includes(value) ? seasons : [value, ...seasons];
    const descriptionId = `${id}-selected`;

    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>Season</Label>
            <Select
                value={String(value)}
                onValueChange={(next) => onChange(Number(next))}
                disabled={disabled}
            >
                <SelectTrigger
                    id={id}
                    aria-describedby={descriptionId}
                    className="w-full"
                >
                    <SelectValue placeholder="Select a season" />
                </SelectTrigger>
                <SelectContent>
                    {options.map((season) => (
                        <SelectItem key={season} value={String(season)}>
                            {formatSeason(season)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <p
                id={descriptionId}
                className="text-xs leading-5 text-muted-foreground"
            >
                Selected season:{' '}
                <span className="font-medium text-foreground">
                    {formatSeason(value)}
                </span>
            </p>
        </div>
    );
}

function formatInteger(value: number | null): string | null {
    return value === null ? null : String(value);
}

function formatDecimal(value: number | null, suffix = ''): string | null {
    return value === null ? null : `${value.toFixed(1)}${suffix}`;
}

function StatTile({
    label,
    value,
    className,
}: {
    label: string;
    value: string | null;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'border-t border-border/70 px-1 py-3.5 first:border-t-0 sm:border-t sm:px-3',
                className,
            )}
        >
            <dt className="text-xs leading-5 text-muted-foreground">{label}</dt>
            <dd
                className={cn(
                    'mt-1 font-display text-2xl leading-none font-semibold tracking-tight tabular-nums',
                    value === null && 'font-sans text-sm font-normal',
                )}
            >
                {value ?? (
                    <span className="text-muted-foreground">Not provided</span>
                )}
            </dd>
        </div>
    );
}

export function PlayerStatsView({
    stats,
    season,
}: {
    stats: PlayerSeasonStats;
    season: number;
}) {
    const heading = stats.player_name ?? `Player ID ${stats.player_id}`;
    const context = [
        formatSeason(season),
        stats.team_name,
        `Player ID ${stats.player_id}`,
    ]
        .filter(Boolean)
        .join(' \u00b7 ');

    const tiles: Array<{ label: string; value: string | null }> = [
        { label: 'Games played', value: String(stats.games_played) },
        {
            label: 'Minutes per game',
            value: formatDecimal(stats.minutes),
        },
        {
            label: 'Points per game (PPG)',
            value: formatDecimal(stats.ppg),
        },
        {
            label: 'Rebounds per game (RPG)',
            value: formatDecimal(stats.rpg),
        },
        {
            label: 'Assists per game (APG)',
            value: formatDecimal(stats.apg),
        },
        {
            label: 'Steals per game (SPG)',
            value: formatDecimal(stats.spg),
        },
        {
            label: 'Blocks per game (BPG)',
            value: formatDecimal(stats.bpg),
        },
        {
            label: 'Turnovers per game (TOPG)',
            value: formatDecimal(stats.topg),
        },
        {
            label: 'Field goal percentage (FG%)',
            value: formatDecimal(stats.fg_pct, '%'),
        },
        {
            label: '3-point percentage (3P%)',
            value: formatDecimal(stats.three_point_pct, '%'),
        },
        {
            label: 'Free throw percentage (FT%)',
            value: formatDecimal(stats.ft_pct, '%'),
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border/70 pb-3">
                <h3 className="font-display text-xl font-semibold tracking-tight text-balance">
                    {heading}
                </h3>
                <p className="font-mono text-xs text-muted-foreground">
                    {context}
                </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-3 gap-y-0 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {tiles.map((tile) => (
                    <StatTile
                        key={tile.label}
                        label={tile.label}
                        value={tile.value}
                    />
                ))}
            </dl>

            <p className="border-t border-border/60 pt-3 text-xs leading-5 text-pretty text-muted-foreground">
                Per-game averages are calculated from the game lines returned
                for this season. Shooting percentages use made and attempted
                totals, not an average of each game&apos;s percentage. Values
                the provider did not report are shown as not provided.
            </p>
        </div>
    );
}

export function TeamStatsView({
    stats,
    season,
    teamName,
}: {
    stats: TeamSeasonStats;
    season: number;
    teamName?: string | null;
}) {
    const heading = stats.team_name ?? teamName ?? `Team ID ${stats.team_id}`;
    const context = [formatSeason(season), `Team ID ${stats.team_id}`].join(
        ' \u00b7 ',
    );

    const tiles: Array<{ label: string; value: string | null }> = [
        {
            label: 'Games played',
            value: formatInteger(stats.games_played),
        },
        { label: 'Wins', value: formatInteger(stats.wins) },
        { label: 'Losses', value: formatInteger(stats.losses) },
        {
            label: 'Win percentage (Win%)',
            value: formatDecimal(stats.win_pct, '%'),
        },
        {
            label: 'Points scored (season total)',
            value: formatInteger(stats.points_scored),
        },
        {
            label: 'Points allowed (season total)',
            value: formatInteger(stats.points_allowed),
        },
        {
            label: 'Rebounds (season total)',
            value: formatInteger(stats.rebounds),
        },
        {
            label: 'Assists (season total)',
            value: formatInteger(stats.assists),
        },
        {
            label: 'Field goal percentage (FG%)',
            value: formatDecimal(stats.field_goal_pct, '%'),
        },
        {
            label: '3-point percentage (3P%)',
            value: formatDecimal(stats.three_point_pct, '%'),
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border/70 pb-3">
                <h3 className="font-display text-xl font-semibold tracking-tight text-balance">
                    {heading}
                </h3>
                <p className="font-mono text-xs text-muted-foreground">
                    {context}
                </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-3 gap-y-0 sm:grid-cols-3 lg:grid-cols-5">
                {tiles.map((tile) => (
                    <StatTile
                        key={tile.label}
                        label={tile.label}
                        value={tile.value}
                    />
                ))}
            </dl>

            <p className="border-t border-border/60 pt-3 text-xs leading-5 text-pretty text-muted-foreground">
                Counting statistics are season totals from the provider&apos;s
                team summary; shooting percentages come from that summary. Wins,
                losses, and win percentage come from the league standings.
                Points allowed is not reported by the provider and is shown as
                not provided rather than estimated.
            </p>
        </div>
    );
}
