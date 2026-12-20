import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    AlertTriangle,
    CheckCircle2,
    Clock3,
    Database,
    RefreshCw,
    WifiOff,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { NbaMeta, NbaMetaSource, Paginated } from '@/types';

const sourceLabels: Record<NbaMetaSource, string> = {
    live: 'Live data',
    cache: 'Recently updated',
    stale: 'Older data',
    unavailable: 'Data unavailable',
    none: 'Not loaded',
};

function sourceBadgeClass(source: NbaMetaSource): string {
    switch (source) {
        case 'live':
            return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
        case 'cache':
            return 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300';
        case 'stale':
            return 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300';
        case 'unavailable':
            return 'border-destructive/40 bg-destructive/10 text-destructive';
        default:
            return 'border-border/70 bg-muted/50 text-muted-foreground';
    }
}

function formatTimestamp(value: string | null): string {
    if (!value) {
        return 'No successful fetch yet';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

function StatusIcon({ source }: { source: NbaMetaSource }) {
    const className = 'size-4';

    switch (source) {
        case 'live':
            return (
                <CheckCircle2
                    aria-hidden="true"
                    className={cn(
                        className,
                        'text-emerald-600 dark:text-emerald-400',
                    )}
                />
            );
        case 'cache':
            return (
                <Clock3
                    aria-hidden="true"
                    className={cn(className, 'text-sky-600 dark:text-sky-400')}
                />
            );
        case 'stale':
            return (
                <AlertTriangle
                    aria-hidden="true"
                    className={cn(
                        className,
                        'text-amber-600 dark:text-amber-400',
                    )}
                />
            );
        case 'unavailable':
            return (
                <WifiOff
                    aria-hidden="true"
                    className={cn(className, 'text-destructive')}
                />
            );
        default:
            return (
                <Database
                    aria-hidden="true"
                    className={cn(className, 'text-primary')}
                />
            );
    }
}

export function DataStatusBanner({
    meta,
    title,
    onRefresh,
    refreshing = false,
    busy = false,
}: {
    meta: NbaMeta;
    title: string;
    onRefresh?: () => void;
    refreshing?: boolean;
    busy?: boolean;
}) {
    const canRefresh =
        onRefresh !== undefined &&
        meta.quota.remaining > 0 &&
        meta.status !== 'idle';

    return (
        <div
            className={cn(
                'border-y px-4 py-4 sm:px-5',
                meta.source === 'unavailable'
                    ? 'border-destructive/35 bg-destructive/5'
                    : meta.source === 'stale'
                      ? 'border-amber-500/35 bg-amber-500/5'
                      : 'border-border/70 bg-card/50',
            )}
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        <StatusIcon source={meta.source} />
                        <span>{title}</span>
                        <Badge
                            variant="outline"
                            className={cn(
                                'font-normal',
                                sourceBadgeClass(meta.source),
                            )}
                        >
                            {sourceLabels[meta.source]}
                        </Badge>
                        {meta.stale && (
                            <Badge variant="secondary" className="font-normal">
                                Stale
                            </Badge>
                        )}
                    </div>

                    {meta.message && (
                        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                            {meta.message}
                        </p>
                    )}

                    <p className="text-xs leading-5 text-muted-foreground">
                        {meta.fetched_at
                            ? `Updated ${formatTimestamp(meta.fetched_at)}`
                            : 'No update yet'}
                    </p>
                </div>

                {onRefresh && meta.status !== 'idle' && (
                    <div className="flex flex-col items-start gap-1 sm:items-end">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onRefresh}
                            disabled={busy || refreshing || !canRefresh}
                        >
                            {refreshing ? (
                                <Spinner />
                            ) : (
                                <RefreshCw
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            )}
                            {refreshing ? 'Refreshing…' : 'Refresh data'}
                        </Button>
                        <span className="text-xs text-muted-foreground">
                            {refreshing
                                ? 'Checking for the latest data…'
                                : busy
                                  ? 'Wait for the current update to finish.'
                                  : canRefresh
                                    ? 'Loads the latest available data.'
                                    : 'Refresh is temporarily unavailable.'}
                        </span>
                    </div>
                )}
            </div>
            <span role="status" aria-live="polite" className="sr-only">
                {refreshing
                    ? 'Refreshing data'
                    : `${sourceLabels[meta.source]}. ${
                          meta.fetched_at
                              ? `Updated ${formatTimestamp(meta.fetched_at)}`
                              : 'No update yet'
                      }`}
            </span>
        </div>
    );
}

function decodePaginationLabel(label: string): string {
    return label
        .replace(/&laquo;/g, '«')
        .replace(/&raquo;/g, '»')
        .replace(/&amp;/g, '&');
}

function paginationUrl(url: string): string {
    try {
        const parsed = new URL(url, 'http://courtvision.local');

        if (
            !parsed.searchParams.has('refresh') &&
            !parsed.searchParams.has('stats_refresh')
        ) {
            return url;
        }

        parsed.searchParams.delete('refresh');
        parsed.searchParams.delete('stats_refresh');

        return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
        return url;
    }
}

export function Pagination<T>({ paginator }: { paginator: Paginated<T> }) {
    if (paginator.last_page <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Pagination"
            className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between"
        >
            <p className="text-sm text-muted-foreground">
                Showing{' '}
                <span className="font-medium text-foreground">
                    {paginator.from ?? 0}
                </span>
                –
                <span className="font-medium text-foreground">
                    {paginator.to ?? 0}
                </span>{' '}
                of{' '}
                <span className="font-medium text-foreground">
                    {paginator.total}
                </span>
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
                {paginator.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={`${link.label}-${index}`}
                            href={paginationUrl(link.url)}
                            preserveScroll
                            className={cn(
                                'inline-flex h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm transition-colors md:h-9 md:min-w-9 md:px-2.5',
                                link.active
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-border/70 bg-background/60 text-muted-foreground hover:border-primary/50 hover:text-foreground',
                            )}
                            aria-current={link.active ? 'page' : undefined}
                        >
                            {decodePaginationLabel(link.label)}
                        </Link>
                    ) : (
                        <span
                            key={`${link.label}-${index}`}
                            aria-disabled="true"
                            className="inline-flex h-11 min-w-11 items-center justify-center rounded-md border border-border/40 px-3 text-sm text-muted-foreground md:h-9 md:min-w-9 md:px-2.5"
                        >
                            {decodePaginationLabel(link.label)}
                        </span>
                    ),
                )}
            </div>
        </nav>
    );
}

export function DataEmptyState({
    icon: Icon = Database,
    title,
    description,
    action,
}: {
    icon?: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center border border-dashed border-border/70 bg-card/40 px-6 py-12 text-center">
            <Icon aria-hidden="true" className="size-5 text-primary" />
            <h3 className="mt-3 font-display text-lg font-semibold tracking-tight">
                {title}
            </h3>
            <p className="mt-1.5 max-w-lg text-sm leading-6 text-pretty text-muted-foreground">
                {description}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
