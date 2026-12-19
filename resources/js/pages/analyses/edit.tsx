import { Head } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';
import { AnalysisForm } from '@/components/analyses/analysis-form';
import Heading from '@/components/heading';
import { Card, CardContent } from '@/components/ui/card';
import { analyses } from '@/routes';
import type { Analysis } from '@/types';

type Props = {
    analysis: Analysis;
    categories: string[];
};

export default function EditAnalysis({ analysis, categories }: Props) {
    return (
        <>
            <Head title={`Edit: ${analysis.title}`} />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="max-w-3xl">
                    <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                        <ClipboardList className="size-4" />
                        Private workspace
                    </p>
                    <Heading
                        title="Edit analysis"
                        description="Refine your notes, update the category, or tighten the argument."
                    />
                </div>

                <Card className="max-w-3xl border-border/70 bg-card/70 shadow-none">
                    <CardContent>
                        <AnalysisForm
                            categories={categories}
                            analysis={analysis}
                            submitLabel="Save changes"
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

EditAnalysis.layout = {
    breadcrumbs: [
        {
            title: 'My Analyses',
            href: analyses(),
        },
        {
            title: 'Edit analysis',
            href: '#',
        },
    ],
};
