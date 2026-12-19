import { Head } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';
import { AnalysisForm } from '@/components/analyses/analysis-form';
import Heading from '@/components/heading';
import { Card, CardContent } from '@/components/ui/card';
import { analyses } from '@/routes';

type Props = {
    categories: string[];
};

export default function CreateAnalysis({ categories }: Props) {
    return (
        <>
            <Head title="New analysis" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="max-w-3xl">
                    <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                        <ClipboardList className="size-4" />
                        Private workspace
                    </p>
                    <Heading
                        title="Write a new analysis"
                        description="Capture an observation about a team, player, game, or trend. You can edit or delete it at any time."
                    />
                </div>

                <Card className="max-w-3xl border-border/70 bg-card/70 shadow-none">
                    <CardContent>
                        <AnalysisForm
                            categories={categories}
                            submitLabel="Create analysis"
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CreateAnalysis.layout = {
    breadcrumbs: [
        {
            title: 'My Analyses',
            href: analyses(),
        },
        {
            title: 'New analysis',
            href: '/analyses/create',
        },
    ],
};
