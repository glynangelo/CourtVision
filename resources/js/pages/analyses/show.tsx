import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Clock3, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DeleteAnalysisDialog } from '@/components/analyses/delete-analysis-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { analyses } from '@/routes';
import type { Analysis } from '@/types';

type Props = {
    analysis: Analysis;
};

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

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="max-w-3xl">
                        <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="-ml-3"
                        >
                            <Link href="/analyses">
                                <ArrowLeft className="size-4" />
                                Back to analyses
                            </Link>
                        </Button>

                        <div className="mt-4">
                            <Badge variant="secondary" className="font-normal">
                                {analysis.category}
                            </Badge>
                            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                                {analysis.title}
                            </h1>
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1.5">
                                    <CalendarDays className="size-4" />
                                    Created{' '}
                                    {formatDateTime(analysis.created_at)}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock3 className="size-4" />
                                    Updated{' '}
                                    {formatDateTime(analysis.updated_at)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/analyses/${analysis.id}/edit`}>
                                <Pencil className="size-4" />
                                Edit
                            </Link>
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => setDeleteOpen(true)}
                        >
                            <Trash2 className="size-4" />
                            Delete
                        </Button>
                    </div>
                </div>

                <Card className="max-w-4xl border-border/70 bg-card/70 shadow-none">
                    <CardHeader>
                        <CardTitle className="text-base font-medium">
                            Analysis
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-base leading-7 whitespace-pre-wrap">
                            {analysis.body}
                        </div>
                    </CardContent>
                </Card>

                <DeleteAnalysisDialog
                    analysis={analysis}
                    open={deleteOpen}
                    onOpenChange={setDeleteOpen}
                />
            </div>
        </>
    );
}

ShowAnalysis.layout = {
    breadcrumbs: [
        {
            title: 'My Analyses',
            href: analyses(),
        },
        {
            title: 'Analysis',
            href: '#',
        },
    ],
};
