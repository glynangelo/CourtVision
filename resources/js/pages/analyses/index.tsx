import { Head, Link, router } from '@inertiajs/react';
import {
    ClipboardList,
    FilePlus2,
    Pencil,
    RotateCcw,
    Search,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { DeleteAnalysisDialog } from '@/components/analyses/delete-analysis-dialog';
import { DataEmptyState, Pagination } from '@/components/nba/data-status';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
    const [loading, setLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Analysis | null>(null);

    useEffect(() => {
        setQuery(filters.q ?? '');
        setCategory(filters.category ?? 'all');
        setSort(filters.sort ?? 'newest');
    }, [filters.q, filters.category, filters.sort]);

    const visit = (
        overrides: {
            q?: string;
            category?: string;
            sort?: string;
            page?: number;
        } = {},
    ) => {
        const nextQuery = overrides.q ?? query;
        const nextCategory = overrides.category ?? category;
        const nextSort = overrides.sort ?? sort;
        const params: Record<string, string | number> = {};

        if (nextQuery.trim() !== '') {
            params.q = nextQuery.trim();
        }

        if (nextCategory !== 'all') {
            params.category = nextCategory;
        }

        if (nextSort !== 'newest') {
            params.sort = nextSort;
        }

        if (overrides.page !== undefined) {
            params.page = overrides.page;
        }

        router.get(analyses.url(), params, {
            preserveState: true,
            preserveScroll: true,
            only: ['analyses', 'filters', 'stats'],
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
        setCategory('all');
        setSort('newest');

        router.get(
            analyses.url(),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                only: ['analyses', 'filters', 'stats'],
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };

    return (
        <>
            <Head title="My Analyses" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card p-6 sm:p-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <Badge
                                variant="outline"
                                className="border-primary/35 bg-primary/10 text-primary"
                            >
                                <ClipboardList className="size-3" />
                                Personal workspace
                            </Badge>
                            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                                My Analyses
                            </h1>
                            <p className="mt-3 leading-7 text-muted-foreground">
                                Save your own observations about teams, players,
                                and games. Every analysis belongs to your
                                account and is only visible to you.
                            </p>
                        </div>

                        <Button asChild size="lg" className="w-fit">
                            <Link href="/analyses/create">
                                <FilePlus2 className="size-4" />
                                New analysis
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="grid gap-4 sm:grid-cols-3">
                    <Card className="border-border/70 bg-card/70 py-4 shadow-none">
                        <CardContent className="px-5">
                            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                                Total saved
                            </p>
                            <p className="mt-1 font-display text-3xl font-semibold">
                                {stats.total}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-border/70 bg-card/70 py-4 shadow-none">
                        <CardContent className="px-5">
                            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                                Categories used
                            </p>
                            <p className="mt-1 font-display text-3xl font-semibold">
                                {stats.categories}
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-border/70 bg-card/70 py-4 shadow-none">
                        <CardContent className="px-5">
                            <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                                Current page
                            </p>
                            <p className="mt-1 font-display text-3xl font-semibold">
                                {analysisPage.current_page}
                                <span className="text-lg font-normal text-muted-foreground">
                                    {' '}
                                    / {analysisPage.last_page}
                                </span>
                            </p>
                        </CardContent>
                    </Card>
                </section>

                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-xl border border-border/70 bg-card/60 p-4 md:grid-cols-[minmax(0,1fr)_190px_170px_auto]"
                >
                    <div className="grid gap-1.5">
                        <Label htmlFor="analysis-search">Search</Label>
                        <Input
                            id="analysis-search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search titles and analysis text"
                            maxLength={100}
                        />
                    </div>

                    <div className="grid gap-1.5">
                        <Label htmlFor="analysis-category">Category</Label>
                        <Select
                            value={category}
                            onValueChange={(value) => {
                                setCategory(value);
                                visit({ category: value });
                            }}
                        >
                            <SelectTrigger id="analysis-category">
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
                            onValueChange={(value) => {
                                setSort(value);
                                visit({ sort: value });
                            }}
                        >
                            <SelectTrigger id="analysis-sort">
                                <SelectValue placeholder="Newest first" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="newest">
                                    Newest first
                                </SelectItem>
                                <SelectItem value="oldest">
                                    Oldest first
                                </SelectItem>
                                <SelectItem value="title">Title A-Z</SelectItem>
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
                            Filter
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

                {analysisPage.data.length > 0 ? (
                    <div
                        className={cn(
                            'grid gap-4 md:grid-cols-2 xl:grid-cols-3',
                            loading && 'opacity-60',
                        )}
                    >
                        {analysisPage.data.map((analysis) => (
                            <Card
                                key={analysis.id}
                                className="h-full border-border/70 bg-card/70 shadow-none transition-colors hover:border-primary/45"
                            >
                                <CardHeader className="gap-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <Badge
                                            variant="secondary"
                                            className="font-normal"
                                        >
                                            {analysis.category}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDate(analysis.updated_at)}
                                        </span>
                                    </div>
                                    <CardTitle className="text-lg leading-6 tracking-tight">
                                        <Link
                                            href={`/analyses/${analysis.id}`}
                                            className="transition-colors hover:text-primary"
                                        >
                                            {analysis.title}
                                        </Link>
                                    </CardTitle>
                                    <CardDescription className="line-clamp-3 leading-6">
                                        {excerpt(analysis.body)}
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="mt-auto flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={`/analyses/${analysis.id}`}
                                            >
                                                Read
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            asChild
                                        >
                                            <Link
                                                href={`/analyses/${analysis.id}/edit`}
                                            >
                                                <Pencil className="size-4" />
                                                Edit
                                            </Link>
                                        </Button>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() =>
                                            setDeleteTarget(analysis)
                                        }
                                    >
                                        <Trash2 className="size-4" />
                                        Delete
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : stats.total === 0 ? (
                    <DataEmptyState
                        icon={ClipboardList}
                        title="Your analysis library is empty"
                        description="Create your first analysis to start building a private record of the teams, players, and games you are studying."
                        action={
                            <Button asChild>
                                <Link href="/analyses/create">
                                    <FilePlus2 className="size-4" />
                                    Create your first analysis
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <DataEmptyState
                        icon={Search}
                        title="No analyses match these filters"
                        description="Try a different search term or clear the category and sort filters to see more of your library."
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

                <Pagination paginator={analysisPage} />

                <DeleteAnalysisDialog
                    analysis={deleteTarget}
                    open={deleteTarget !== null}
                    onOpenChange={(open) => {
                        if (!open) {
                            setDeleteTarget(null);
                        }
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
