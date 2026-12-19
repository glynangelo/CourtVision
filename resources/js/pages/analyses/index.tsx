import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Check, ClipboardList, LockKeyhole } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { analyses, dashboard, teams } from '@/routes';

const plannedFeatures = [
    {
        title: 'Create personal analyses',
        description:
            'Write and save your own observations about teams, players, or games.',
    },
    {
        title: 'Edit and organize',
        description:
            'Return to your saved work, refine it, and keep your analysis library tidy.',
    },
    {
        title: 'Private by default',
        description:
            'Every analysis will belong to your account and remain inaccessible to other users.',
    },
];

export default function AnalysesIndex() {
    return (
        <>
            <Head title="My Analyses" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card p-6 sm:p-8">
                    <Badge
                        variant="outline"
                        className="border-primary/35 bg-primary/10 text-primary"
                    >
                        <LockKeyhole className="size-3" />
                        Protected workspace
                    </Badge>
                    <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                        My Analyses
                    </h1>
                    <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                        This is your personal CourtVision workspace. The route
                        and access protection are in place; creating and
                        managing saved analyses will be built in a later phase.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button asChild>
                            <Link href={teams()} prefetch>
                                Explore the Teams chapter
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={dashboard()} prefetch>
                                Back to Dashboard
                            </Link>
                        </Button>
                    </div>
                </section>

                <Card className="border-dashed border-primary/30 bg-card/60 shadow-none">
                    <CardHeader>
                        <div className="flex items-center gap-2 text-sm font-medium text-primary">
                            <ClipboardList className="size-4" />
                            Coming in the CRUD phase
                        </div>
                        <CardTitle className="mt-2 text-2xl tracking-tight">
                            Your analysis library starts here
                        </CardTitle>
                        <CardDescription className="max-w-2xl leading-6">
                            No analyses are stored yet. This placeholder marks
                            the protected area where user-owned analysis
                            management will live.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-3">
                        {plannedFeatures.map((feature) => (
                            <div
                                key={feature.title}
                                className="rounded-xl border border-border/70 bg-background/40 p-4"
                            >
                                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/20">
                                    <Check className="size-4" />
                                </span>
                                <h2 className="mt-3 font-medium">
                                    {feature.title}
                                </h2>
                                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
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
