import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Clock3, LockKeyhole, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DeleteAnalysisDialog } from '@/components/analyses/delete-analysis-dialog';
import { Button } from '@/components/ui/button';
import { analyses } from '@/routes';
import type { Analysis } from '@/types';

type Props = {
    analysis: Analysis;
};

const DELETED_ANALYSIS_STORAGE_KEY = 'courtvision:analysis-deleted-title';
const ANALYSIS_DELETED_EVENT = 'courtvision:analysis-deleted';

function formatDateTime(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

export default function ShowAnalysis({ analysis }: Props) {
    const [deleteOpen, setDeleteOpen] = useState(false);

    return (
        <>
            <Head title={analysis.title} />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="-ml-3 text-muted-foreground hover:text-foreground"
                    >
                        <Link href={analyses()} prefetch>
                            <ArrowLeft aria-hidden="true" className="size-4" />
                            Back to analyses
                        </Link>
                    </Button>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link
                                href={`/analyses/${analysis.id}/edit`}
                                prefetch
                            >
                                <Pencil aria-hidden="true" className="size-4" />
                                Edit
                            </Link>
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => setDeleteOpen(true)}
                        >
                            <Trash2 aria-hidden="true" className="size-4" />
                            Delete
                        </Button>
                    </div>
                </div>

                <header className="border-b border-border/70 pb-8">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <span className="inline-flex items-center border border-primary/35 px-2 py-0.5 text-xs font-medium text-primary">
                            {analysis.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <LockKeyhole
                                aria-hidden="true"
                                className="size-3.5"
                            />
                            Private to your account
                        </span>
                    </div>
                    <h1 className="mt-5 max-w-3xl font-display text-3xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
                        {analysis.title}
                    </h1>
                    <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                            <Clock3 aria-hidden="true" className="size-4" />
                            Last updated {formatDateTime(analysis.updated_at)}
                        </span>
                    </p>
                </header>

                <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-start">
                    <article aria-labelledby="analysis-body-heading">
                        <h2
                            id="analysis-body-heading"
                            className="font-display text-2xl font-semibold tracking-tight text-balance"
                        >
                            The analysis
                        </h2>
                        <div className="mt-5 max-w-[68ch] text-base leading-8 text-pretty break-words whitespace-pre-wrap text-foreground/90">
                            {analysis.body}
                        </div>
                    </article>

                    <aside
                        aria-label="Analysis details"
                        className="lg:sticky lg:top-24"
                    >
                        <h2 className="flex items-center gap-2 font-display text-base font-semibold tracking-tight">
                            <LockKeyhole
                                aria-hidden="true"
                                className="size-4 text-primary"
                            />
                            Analysis details
                        </h2>
                        <dl className="mt-5 space-y-4 text-sm">
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Category
                                </dt>
                                <dd className="mt-1 font-medium">
                                    {analysis.category}
                                </dd>
                            </div>
                            <div className="border-t border-border/60 pt-4">
                                <dt className="text-xs text-muted-foreground">
                                    Created
                                </dt>
                                <dd className="mt-1 font-medium">
                                    {formatDateTime(analysis.created_at)}
                                </dd>
                            </div>
                            <div className="border-t border-border/60 pt-4">
                                <dt className="text-xs text-muted-foreground">
                                    Last updated
                                </dt>
                                <dd className="mt-1 font-medium">
                                    {formatDateTime(analysis.updated_at)}
                                </dd>
                            </div>
                        </dl>
                    </aside>
                </div>

                <DeleteAnalysisDialog
                    analysis={analysis}
                    open={deleteOpen}
                    onOpenChange={setDeleteOpen}
                    onDeleted={(title) => {
                        try {
                            window.sessionStorage.setItem(
                                DELETED_ANALYSIS_STORAGE_KEY,
                                title,
                            );
                        } catch {
                            // Ignore storage access failures (e.g. privacy mode).
                        }

                        window.dispatchEvent(
                            new CustomEvent(ANALYSIS_DELETED_EVENT, {
                                detail: { title },
                            }),
                        );
                    }}
                />
            </div>
        </>
    );
}

ShowAnalysis.layout = ({ analysis }: Props) => ({
    breadcrumbs: [
        {
            title: 'My Analyses',
            href: analyses(),
        },
        {
            title: 'Analysis details',
            href: `/analyses/${analysis.id}`,
        },
    ],
});
