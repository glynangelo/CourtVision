import { Head, Link, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ArrowRight,
    Building2,
    CalendarDays,
    Check,
    LockKeyhole,
    Users,
} from 'lucide-react';
import { NarrativeHero } from '@/components/nba/narrative-ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { analyses, games, login, players, register, teams } from '@/routes';

const threads: {
    icon: LucideIcon;
    title: string;
    description: string;
    href: ReturnType<typeof teams>;
    linkLabel: string;
}[] = [
    {
        icon: Building2,
        title: 'Teams set the context',
        description:
            'Organizations define the identities, structures, and competitive environments in which every game is played.',
        href: teams(),
        linkLabel: 'Revisit Teams',
    },
    {
        icon: Users,
        title: 'Players drive the execution',
        description:
            'Athletes bring different roles and skills to the floor, turning team structure into action possession by possession.',
        href: players(),
        linkLabel: 'Revisit Players',
    },
    {
        icon: CalendarDays,
        title: 'Games reveal the result',
        description:
            'Matchups bring context and execution together, producing the outcomes and patterns that analysts work to understand.',
        href: games(),
        linkLabel: 'Revisit Games',
    },
];

const foundationChecks = [
    'Public narrative routes and responsive layout',
    'Existing Fortify authentication and settings preserved',
    'Protected dashboard and My Analyses workspace shell',
];

export default function NbaConclusion() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Understanding the Bigger Picture" />

            <NarrativeHero
                eyebrow="Conclusion"
                title="Understanding the Bigger Picture"
                description="A box score can tell us what happened. A roster can tell us who was involved. A team profile can tell us where they fit. Real insight begins when we connect all three—and keep asking what the numbers mean in context."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section>
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            Bringing the threads together
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                            No single layer tells the whole story
                        </h2>
                        <p className="mt-4 leading-7 text-muted-foreground">
                            Teams, players, and games are not separate subjects.
                            They are three perspectives on the same sport, and
                            each one becomes more meaningful when read alongside
                            the others.
                        </p>
                    </div>

                    <div className="mt-10 grid gap-5 md:grid-cols-3">
                        {threads.map((thread) => (
                            <Card
                                key={thread.title}
                                className="group h-full border-border/70 bg-card/70 shadow-none transition-colors hover:border-primary/45"
                            >
                                <CardHeader className="flex-1">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/20">
                                        <thread.icon className="size-5" />
                                    </span>
                                    <CardTitle className="mt-4 text-xl tracking-tight">
                                        {thread.title}
                                    </CardTitle>
                                    <CardDescription className="leading-6">
                                        {thread.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="mt-auto">
                                    <Link
                                        href={thread.href}
                                        prefetch
                                        className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                                    >
                                        {thread.linkLabel}
                                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                                    </Link>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                <section className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card p-6 sm:p-10">
                    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
                        <div>
                            <Badge
                                variant="outline"
                                className="border-primary/35 bg-primary/10 text-primary"
                            >
                                From reading to analyzing
                            </Badge>
                            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                                Turn the narrative into your own analysis
                            </h2>
                            <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
                                The public chapters are open to everyone.
                                CourtVision&apos;s personal workspace is
                                protected by your account and reserved for
                                saving and managing your own analyses as the
                                platform grows.
                            </p>

                            <div className="mt-7 flex flex-wrap gap-3">
                                {auth.user ? (
                                    <Button size="lg" asChild>
                                        <Link href={analyses()} prefetch>
                                            <LockKeyhole className="size-4" />
                                            Open My Analyses
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        {/* @chisel-registration */}
                                        <Button size="lg" asChild>
                                            <Link href={register()}>
                                                Create an account
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </Button>
                                        {/* @end-chisel-registration */}
                                        <Button
                                            size="lg"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link href={login()}>
                                                Log in to your workspace
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>

                        <Card className="border-border/70 bg-background/50 shadow-none">
                            <CardHeader>
                                <Badge
                                    variant="secondary"
                                    className="w-fit border border-border/70"
                                >
                                    Foundation preview
                                </Badge>
                                <CardTitle className="mt-2 text-lg tracking-tight">
                                    What is ready today
                                </CardTitle>
                                <CardDescription className="leading-6">
                                    CourtVision is being delivered in phases.
                                    Live NBA data and saved analyses are not
                                    fabricated or simulated here—they arrive in
                                    later phases.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-3">
                                    {foundationChecks.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-start gap-2.5 text-sm"
                                        >
                                            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                                                <Check className="size-3" />
                                            </span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </div>
        </>
    );
}
