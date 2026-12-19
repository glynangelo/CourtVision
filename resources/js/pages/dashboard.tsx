import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CalendarDays,
    LockKeyhole,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { analyses, dashboard, games, players, teams } from '@/routes';

const narrativeLinks = [
    {
        title: 'Teams',
        description: 'Understanding the competition',
        href: teams(),
        icon: Building2,
    },
    {
        title: 'Players',
        description: 'The athletes behind the game',
        href: players(),
        icon: Users,
    },
    {
        title: 'Games',
        description: 'Where performance becomes results',
        href: games(),
        icon: CalendarDays,
    },
];

export default function Dashboard() {
    const { auth } = usePage().props;
    const firstName = auth.user?.name?.trim().split(/\s+/)[0] ?? 'there';

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card p-6 sm:p-8">
                    <Badge
                        variant="outline"
                        className="border-primary/35 bg-primary/10 text-primary"
                    >
                        Your CourtVision workspace
                    </Badge>
                    <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                        Welcome back, {firstName}
                    </h1>
                    <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                        Explore the public NBA narrative, then step into your
                        protected workspace. Live league data is loaded through
                        the Laravel backend, and your saved analyses live in
                        your private library.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <Button asChild>
                            <Link href={teams()} prefetch>
                                Explore the narrative
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={analyses()} prefetch>
                                <LockKeyhole className="size-4" />
                                Open My Analyses
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
                    <Card className="border-border/70 bg-card/70 shadow-none">
                        <CardHeader>
                            <Badge variant="secondary" className="w-fit">
                                The narrative
                            </Badge>
                            <CardTitle className="text-2xl tracking-tight">
                                Continue the story
                            </CardTitle>
                            <CardDescription className="leading-6">
                                Move between the three public chapters that
                                frame the league.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-3 sm:grid-cols-3">
                            {narrativeLinks.map((item) => (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    prefetch
                                    className="group rounded-xl border border-border/70 bg-background/40 p-4 transition-colors hover:border-primary/45 hover:bg-background/70"
                                >
                                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/20">
                                        <item.icon className="size-4" />
                                    </span>
                                    <span className="mt-3 block font-medium">
                                        {item.title}
                                    </span>
                                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                                        {item.description}
                                    </span>
                                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                                        Open
                                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                    </span>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="border-dashed border-primary/30 bg-card/60 shadow-none">
                        <CardHeader className="flex-1">
                            <Badge
                                variant="outline"
                                className="w-fit border-primary/30 bg-primary/10 text-primary"
                            >
                                Protected area
                            </Badge>
                            <CardTitle className="mt-2 text-2xl tracking-tight">
                                My Analyses
                            </CardTitle>
                            <CardDescription className="leading-6">
                                Your personal analysis workspace is protected.
                                Create, edit, and organize your own game, team,
                                and player analyses; only you can view or change
                                them.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="mt-auto">
                            <Button
                                variant="outline"
                                asChild
                                className="w-full"
                            >
                                <Link href={analyses()} prefetch>
                                    Open workspace
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </section>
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
