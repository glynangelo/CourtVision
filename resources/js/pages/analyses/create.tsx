import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { AnalysisForm } from '@/components/analyses/analysis-form';
import { Button } from '@/components/ui/button';
import { analyses } from '@/routes';

type Props = {
    categories: string[];
};

export default function CreateAnalysis({ categories }: Props) {
    return (
        <>
            <Head title="New analysis" />

            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                <div>
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="-ml-3 text-muted-foreground hover:text-foreground"
                    >
                        <Link href={analyses()} prefetch>
                            <ArrowLeft aria-hidden="true" className="size-4" />
                            Back to My Analyses
                        </Link>
                    </Button>
                </div>

                <header className="border-b border-border/70 pb-6">
                    <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
                        Write a new analysis
                    </h1>
                    <p className="mt-3 max-w-2xl leading-7 text-pretty text-muted-foreground">
                        Capture an observation about a team, player, game, or
                        trend in your private workspace. You can edit or delete
                        it at any time.
                    </p>
                </header>

                <section aria-labelledby="analysis-form-heading">
                    <h2
                        id="analysis-form-heading"
                        className="font-display text-xl font-semibold tracking-tight text-balance"
                    >
                        Analysis details
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-sm leading-6 text-pretty text-muted-foreground">
                        Give the analysis a clear title, choose a category, and
                        build your argument below.
                    </p>
                    <div className="mt-6">
                        <AnalysisForm
                            categories={categories}
                            submitLabel="Create analysis"
                        />
                    </div>
                </section>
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
