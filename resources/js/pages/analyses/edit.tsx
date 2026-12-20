import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { AnalysisForm } from '@/components/analyses/analysis-form';
import { Button } from '@/components/ui/button';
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

            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                <div>
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="-ml-3 text-muted-foreground hover:text-foreground"
                    >
                        <Link href={`/analyses/${analysis.id}`} prefetch>
                            <ArrowLeft aria-hidden="true" className="size-4" />
                            Back to analysis
                        </Link>
                    </Button>
                </div>

                <header className="border-b border-border/70 pb-6">
                    <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
                        Edit analysis
                    </h1>
                    <p className="mt-3 max-w-2xl leading-7 text-pretty text-muted-foreground">
                        Refine your analysis, update the category, or tighten
                        the argument.
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Current title:{' '}
                        <span className="font-medium text-foreground">
                            {analysis.title}
                        </span>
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
                        Update the title, category, or body. Changes are saved
                        to your private library.
                    </p>
                    <div className="mt-6">
                        <AnalysisForm
                            categories={categories}
                            analysis={analysis}
                            submitLabel="Save changes"
                        />
                    </div>
                </section>
            </div>
        </>
    );
}

EditAnalysis.layout = ({ analysis }: Props) => ({
    breadcrumbs: [
        {
            title: 'My Analyses',
            href: analyses(),
        },
        {
            title: 'Edit analysis',
            href: `/analyses/${analysis.id}/edit`,
        },
    ],
});
