import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    ClipboardList,
    FilePlus2,
    Filter,
    Pencil,
    RotateCcw,
    Search,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { DeleteAnalysisDialog } from '@/components/analyses/delete-analysis-dialog';
import { DataEmptyState, Pagination } from '@/components/nba/data-status';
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
import { analyses } from '@/routes';
import type {
    Analysis,
    AnalysisFilters,
    AnalysisStats,
    Paginated,
} from '@/types';

type Props = {
    analyses: Paginated<Analysis>;
    filters: AnalysisFilters;
    categories: string[];
    stats: AnalysisStats;
};

type PendingAction = 'apply' | 'reset' | null;

const DELETED_ANALYSIS_STORAGE_KEY = 'courtvision:analysis-deleted-title';
const ANALYSIS_DELETED_EVENT = 'courtvision:analysis-deleted';

function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString(undefined, {
        dateStyle: 'medium',
    });
}

function excerpt(body: string): string {
    const trimmed = body.trim();

    return trimmed.length > 170
        ? `${trimmed.slice(0, 170).trimEnd()}...`
        : trimmed;
}

export default function AnalysesIndex({
    analyses: analysisPage,
    filters,
    categories,
    stats,
}: Props) {
    const [query, setQuery] = useState(filters.q ?? '');
    const [category, setCategory] = useState(filters.category ?? 'all');
    const [sort, setSort] = useState(filters.sort ?? 'newest');
    const [pending, setPending] = useState<PendingAction>(null);
    const [deleteTarget, setDeleteTarget] = useState<Analysis | null>(null);
    const [announcement, setAnnouncement] = useState('');
    const loading = pending !== null;
    const committedQuery = filters.q.trim();
    const committedCategory = filters.category ?? 'all';
    const committedSort = filters.sort ?? 'newest';
    const hasPendingChanges =
        query.trim() !== committedQuery ||
        category !== committedCategory ||
        sort !== committedSort;
    const hasCommittedFilters =
        committedQuery !== '' ||
        committedCategory !== 'all' ||
        committedSort !== 'newest';

    useEffect(() => {
        setQuery(filters.q ?? '');
        setCategory(filters.category ?? 'all');
        setSort(filters.sort ?? 'newest');
    }, [filters.q, filters.category, filters.sort]);

    useEffect(() => {
        const announceDeleted = (title: string) => {
            setAnnouncement(
                title !== '' ? `Deleted “${title}”.` : 'Analysis deleted.',
            );
            window.requestAnimationFrame(() => {
                document.getElementById('analyses-heading')?.focus();
            });
        };
        const handleDeleted = (event: Event) => {
            const detail = (event as CustomEvent<{ title?: string }>).detail;

            try {
                window.sessionStorage.removeItem(DELETED_ANALYSIS_STORAGE_KEY);
            } catch {
                // Ignore storage access failures (e.g. privacy mode).
            }

            announceDeleted(
                typeof detail?.title === 'string' ? detail.title : '',
            );
        };

        let pendingTitle: string | null = null;

        try {
            pendingTitle = window.sessionStorage.getItem(
                DELETED_ANALYSIS_STORAGE_KEY,
            );
        } catch {
            // Ignore storage access failures (e.g. privacy mode).
        }

        if (pendingTitle !== null) {
            handleDeleted(
                new CustomEvent(ANALYSIS_DELETED_EVENT, {
                    detail: { title: pendingTitle },
                }),
            );
        }

        window.addEventListener(ANALYSIS_DELETED_EVENT, handleDeleted);

        return () =>
            window.removeEventListener(ANALYSIS_DELETED_EVENT, handleDeleted);
    }, []);

    const draftParams = (): Record<string, string | number> => {
        const params: Record<string, string | number> = {};

        if (query.trim() !== '') {
            params.q = query.trim();
        }

        if (category !== 'all') {
            params.category = category;
        }

        if (sort !== 'newest') {
            params.sort = sort;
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

        router.get(analyses.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: ['analyses', 'filters', 'stats'],
            onStart: () => {
                setAnnouncement('');
                setPending(action);
            },
            onFinish: () => setPending(null),
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (loading || !hasPendingChanges) {
            return;
        }

        go(draftParams(), 'apply');
    };

    const reset = () => {
        if (loading) {
            return;
        }

        setQuery('');
        setCategory('all');
        setSort('newest');

        if (hasCommittedFilters) {
            go({}, 'reset');
        }
    };

    const applyDisabled = loading || !hasPendingChanges;
    const resetDisabled =
        loading ||
        (query === '' &&
            category === 'all' &&
            sort === 'newest' &&
            !hasCommittedFilters);
    const sortLabels: Record<string, string> = {
        newest: 'newest first',
        oldest: 'oldest first',
        title: 'title A–Z',
    };
    const activeFilterSummary = [
        committedQuery !== '' ? `search “${committedQuery}”` : null,
        committedCategory !== 'all' ? committedCategory : null,
        committedSort !== 'newest'
            ? `sorted ${sortLabels[committedSort] ?? committedSort}`
            : null,
    ]
        .filter(Boolean)
        .join(', ');
    const showingAnnouncement = `Showing ${analysisPage.data.length} of ${analysisPage.total} analyses${
        activeFilterSummary ? ` for ${activeFilterSummary}` : ''
    }`;
    const statusAnnouncement = loading
        ? 'Loading analyses'
        : announcement || showingAnnouncement;

    return (
        <>
            <Head title="My Analyses" />

            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
                <section className="border-b border-border/70 pb-8">
                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                        <div className="max-w-3xl min-w-0">
                            <h1
                                id="analyses-heading"
                                tabIndex={-1}
                                className="rounded-sm font-display text-4xl leading-[1.02] font-semibold tracking-tight text-balance focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:text-5xl"
                            >
                                My Analyses
                            </h1>
                            <p className="mt-4 max-w-2xl leading-7 text-pretty text-muted-foreground">
                                Save your own observations about teams, players,
                                and games. Every analysis belongs to your
                                account and is only visible to you.
                            </p>
                        </div>

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-end lg:flex-col lg:items-end">
                            <dl className="flex items-end gap-7">
                                <div>
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Total saved
                                    </dt>
                                    <dd className="mt-1 font-display text-4xl leading-none font-semibold tabular-nums">
                                        {stats.total}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs font-medium text-muted-foreground">
                                        Categories used
                                    </dt>
                                    <dd className="mt-1 font-display text-4xl leading-none font-semibold tabular-nums">
                                        {stats.categories}
                                    </dd>
                                </div>
                            </dl>
                            <Button asChild size="lg" className="w-fit">
                                <Link href="/analyses/create" prefetch>
                                    <FilePlus2
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    New analysis
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>

                <form
                    onSubmit={submit}
                    aria-label="Filter analyses"
                    className="border border-border/70 bg-card/60 p-4 sm:p-5"
                >
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_190px_170px_auto]">
                        <div className="grid gap-1.5 sm:col-span-2 xl:col-span-1">
                            <Label htmlFor="analysis-search">Search</Label>
                            <div className="relative">
                                <Search
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    id="analysis-search"
                                    value={query}
                                    onChange={(event) =>
                                        setQuery(event.target.value)
                                    }
                                    placeholder="Search titles and analysis text"
                                    maxLength={100}
                                    className="pl-9"
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="analysis-category">Category</Label>
                            <Select
                                value={category}
                                onValueChange={setCategory}
                                disabled={loading}
                            >
                                <SelectTrigger
                                    id="analysis-category"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="All categories" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All categories
                                    </SelectItem>
                                    {categories.map((item) => (
                                        <SelectItem key={item} value={item}>
                                            {item}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="analysis-sort">Sort</Label>
                            <Select
                                value={sort}
                                onValueChange={setSort}
                                disabled={loading}
                            >
                                <SelectTrigger
                                    id="analysis-sort"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Newest first" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">
                                        Newest first
                                    </SelectItem>
                                    <SelectItem value="oldest">
                                        Oldest first
                                    </SelectItem>
                                    <SelectItem value="title">
                                        Title A-Z
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 xl:col-span-1">
                            <Button
                                type="submit"
                                disabled={applyDisabled}
                                aria-label="Apply analysis filters"
                            >
                                {pending === 'apply' ? (
                                    <Spinner />
                                ) : (
                                    <Filter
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
                    </div>
                </form>

                <p role="status" aria-live="polite" className="sr-only">
                    {statusAnnouncement}
                </p>

                <h2 className="sr-only">Saved analyses</h2>

                <div
                    aria-busy={loading}
                    className={cn(
                        'space-y-5 transition-opacity',
                        loading && 'opacity-60',
                    )}
                >
                    {analysisPage.data.length > 0 ? (
                        <div className="grid gap-x-8 gap-y-8 md:grid-cols-2 xl:grid-cols-3">
                            {analysisPage.data.map((analysis) => (
                                <article
                                    key={analysis.id}
                                    className="flex h-full flex-col"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                        <span className="inline-flex items-center border border-primary/35 px-2 py-0.5 text-xs font-medium text-primary">
                                            {analysis.category}
                                        </span>
                                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <CalendarDays
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            {formatDate(analysis.updated_at)}
                                        </span>
                                    </div>
                                    <h3 className="mt-4 font-display text-xl leading-7 font-semibold tracking-tight text-balance">
                                        <Link
                                            href={`/analyses/${analysis.id}`}
                                            prefetch
                                            className="rounded-sm transition-colors hover:text-primary"
                                        >
                                            {analysis.title}
                                        </Link>
                                    </h3>
                                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-pretty text-muted-foreground">
                                        {excerpt(analysis.body)}
                                    </p>

                                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-6">
                                        <div className="flex items-center gap-1 sm:gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="px-2 sm:px-3"
                                                asChild
                                            >
                                                <Link
                                                    href={`/analyses/${analysis.id}`}
                                                    prefetch
                                                >
                                                    Read
                                                    <ArrowRight
                                                        aria-hidden="true"
                                                        className="size-3.5"
                                                    />
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="px-2 sm:px-3"
                                                asChild
                                            >
                                                <Link
                                                    href={`/analyses/${analysis.id}/edit`}
                                                    prefetch
                                                >
                                                    <Pencil
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                    Edit
                                                </Link>
                                            </Button>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="px-2 text-destructive hover:bg-destructive/10 hover:text-destructive sm:px-3"
                                            aria-label={`Delete analysis: ${analysis.title}`}
                                            disabled={loading}
                                            onClick={() =>
                                                setDeleteTarget(analysis)
                                            }
                                        >
                                            <Trash2
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Delete
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : stats.total === 0 ? (
                        <DataEmptyState
                            icon={ClipboardList}
                            title="Your analysis library is empty"
                            description="Create your first analysis to start building a private library of the teams, players, and games you are studying."
                            action={
                                <Button asChild>
                                    <Link href="/analyses/create" prefetch>
                                        <FilePlus2
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Create your first analysis
                                    </Link>
                                </Button>
                            }
                        />
                    ) : (
                        <DataEmptyState
                            icon={Search}
                            title="No analyses match these filters"
                            description="Try a different search term or clear the filters to see more of your library."
                            action={
                                <Button
                                    type="button"
                                    variant="outline"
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
                                    Clear filters
                                </Button>
                            }
                        />
                    )}

                    <Pagination paginator={analysisPage} />
                </div>

                <DeleteAnalysisDialog
                    analysis={deleteTarget}
                    open={deleteTarget !== null}
                    onOpenChange={(open) => {
                        if (!open) {
                            setDeleteTarget(null);
                        }
                    }}
                    onDeleted={(title) => {
                        setAnnouncement(`Deleted “${title}”.`);
                        window.requestAnimationFrame(() => {
                            document
                                .getElementById('analyses-heading')
                                ?.focus();
                        });
                    }}
                />
            </div>
        </>
    );
}

AnalysesIndex.layout = {
    breadcrumbs: [
        {
            title: 'My Analyses',
            href: analyses(),
        },
    ],
};
