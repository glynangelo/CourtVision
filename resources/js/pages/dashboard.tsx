import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { analyses, dashboard, games, players, teams } from '@/routes';

const narrativeLinks = [
    {
        title: 'Teams',
        description: 'Understanding the competition',
        href: teams(),
    },
    {
        title: 'Players',
        description: 'The athletes behind the game',
        href: players(),
    },
    {
        title: 'Games',
        description: 'Where performance becomes results',
        href: games(),
    },
];

export default function Dashboard() {
    const { auth } = usePage().props;
    const firstName = auth.user?.name?.trim().split(/\s+/)[0] ?? 'there';

    return (
        <>
            <Head title="Dashboard" />

            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
                <section className="border-b border-border/70 pb-9">
                    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-end">
                        <div className="min-w-0">
                            <h1 className="font-display text-4xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-5xl">
                                Welcome back, {firstName}
                            </h1>
                            <p className="mt-4 max-w-2xl leading-7 text-pretty text-muted-foreground">
                                Explore the public NBA narrative, then keep your
                                own analyses in a private workspace. League data
                                loads on demand, and your saved work stays
                                private to your account.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Button asChild className="w-full justify-between">
                                <Link href={teams()} prefetch>
                                    Explore the narrative
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                asChild
                                className="w-full justify-between"
                            >
                                <Link href={analyses()} prefetch>
                                    <span className="inline-flex items-center gap-2">
                                        <LockKeyhole
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Open My Analyses
                                    </span>
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>

                <div className="grid gap-12 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)]">
                    <section aria-labelledby="narrative-heading">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2
                                    id="narrative-heading"
                                    className="font-display text-3xl font-semibold tracking-tight text-balance"
                                >
                                    Continue the story
                                </h2>
                            </div>
                            <p className="max-w-xs text-sm leading-6 text-muted-foreground sm:text-right">
                                Three public chapters frame the league.
                            </p>
                        </div>

                        <div className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-3">
                            {narrativeLinks.map((item) => (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    prefetch
                                    className="group flex min-h-11 flex-col rounded-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                                >
                                    <span className="font-display text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary group-focus-visible:text-primary">
                                        {item.title}
                                    </span>
                                    <span className="mt-1 text-sm leading-6 text-pretty text-muted-foreground">
                                        {item.description}
                                    </span>
                                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-medium text-primary">
                                        Open chapter
                                        <ArrowRight
                                            aria-hidden="true"
                                            className="size-3.5 transition-transform group-hover:translate-x-0.5"
                                        />
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <aside
                        aria-labelledby="workspace-heading"
                        className="border-t border-border/70 pt-6 xl:border-t-0 xl:border-l xl:pl-8"
                    >
                        <h2
                            id="workspace-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance"
                        >
                            My Analyses
                        </h2>
                        <p className="mt-3 leading-7 text-pretty text-muted-foreground">
                            Your personal analysis workspace. Create, edit, and
                            revisit your own analyses of games, teams, and
                            players; only you can view or change them.
                        </p>
                        <Button
                            variant="outline"
                            asChild
                            className="mt-6 w-full justify-between"
                        >
                            <Link href={analyses()} prefetch>
                                Open workspace
                                <ArrowRight
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </Link>
                        </Button>
                    </aside>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
