import { Head, Link, usePage } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ArrowRight,
    Building2,
    CalendarDays,
    LockKeyhole,
    Users,
} from 'lucide-react';
import {
    InsightCard,
    NarrativeHero,
    SectionPager,
} from '@/components/nba/narrative-ui';
import { Button } from '@/components/ui/button';
import {
    analyses,
    games,
    home,
    login,
    players,
    register,
    teams,
} from '@/routes';

const arc = [
    {
        index: '01',
        title: 'Opening',
        summary: 'The central question and the five-chapter route',
        href: home(),
    },
    {
        index: '02',
        title: 'Teams',
        summary: 'Franchise identity and league structure',
        href: teams(),
    },
    {
        index: '03',
        title: 'Players',
        summary: 'Individual profiles inside the team context',
        href: players(),
    },
    {
        index: '04',
        title: 'Games',
        summary: 'Dated matchups, status, and scores when recorded',
        href: games(),
    },
    {
        index: '05',
        title: 'Conclusion',
        summary: 'What the layers show together, and their limits',
        href: null,
    },
];

const threads: {
    icon: LucideIcon;
    title: string;
    description: string;
    href: ReturnType<typeof teams>;
    linkLabel: string;
}[] = [
    {
        icon: Building2,
        title: 'Franchise identity and structure',
        description:
            'Revisit the directory to check how a team is named, where it is based, and which conference and division it belongs to.',
        href: teams(),
        linkLabel: 'Open Teams',
    },
    {
        icon: Users,
        title: 'Individual player profiles',
        description:
            'Return to the lookup to examine the fields available for a player: position, team affiliation, measurements, background, and experience.',
        href: players(),
        linkLabel: 'Open Players',
    },
    {
        icon: CalendarDays,
        title: 'Dated matchups and scores',
        description:
            'Use the scoreboard to load a date and read the matchups, statuses, venues, and scores recorded for that day.',
        href: games(),
        linkLabel: 'Open Games',
    },
];

export default function NbaConclusion() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Understanding the bigger picture" />

            <NarrativeHero
                eyebrow="Chapter 05 of 05 · Conclusion"
                title="Understanding the bigger picture"
                description="The narrative began with a question and moved through five chapters: from franchise structure to player profiles to dated games. This closing chapter brings those perspectives together, shows what the available data can help you examine, and marks where its limits begin."
                aside={
                    <div>
                        <h2 className="font-display text-xl font-semibold tracking-tight text-balance">
                            The path that led here
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-pretty text-muted-foreground">
                            Each chapter added a different scale of context. Use
                            the arc to revisit any step.
                        </p>
                        <ol className="mt-5 border-t border-border/70">
                            {arc.map((stage) =>
                                stage.href ? (
                                    <li key={stage.index}>
                                        <Link
                                            href={stage.href}
                                            prefetch
                                            className="group flex min-h-16 items-center gap-4 border-b border-border/70 py-3 transition-colors hover:border-primary/50"
                                        >
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {stage.index}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block font-display text-base font-semibold tracking-tight transition-colors group-hover:text-primary">
                                                    {stage.title}
                                                </span>
                                                <span className="block text-xs leading-5 text-muted-foreground">
                                                    {stage.summary}
                                                </span>
                                            </span>
                                            <ArrowRight
                                                aria-hidden="true"
                                                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                                            />
                                        </Link>
                                    </li>
                                ) : (
                                    <li key={stage.index}>
                                        <div className="flex min-h-16 items-center gap-4 border-b border-border/70 py-3">
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {stage.index}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex flex-wrap items-center gap-2 font-display text-base font-semibold tracking-tight">
                                                    {stage.title}
                                                    <span className="text-xs font-medium text-muted-foreground">
                                                        You are here
                                                    </span>
                                                </span>
                                                <span className="block text-xs leading-5 text-muted-foreground">
                                                    {stage.summary}
                                                </span>
                                            </span>
                                        </div>
                                    </li>
                                ),
                            )}
                        </ol>
                    </div>
                }
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section aria-labelledby="closing-synthesis-heading">
                    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16">
                        <div>
                            <h2
                                id="closing-synthesis-heading"
                                className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                            >
                                What connects the five chapters
                            </h2>
                            <p className="mt-4 leading-7 text-pretty text-muted-foreground">
                                Inside the NBA moved through five chapters in
                                sequence. Opening set the question; Teams
                                established franchise identity and league
                                structure; Players focused on individual
                                profiles inside that structure; Games put both
                                on a specific date; and this conclusion gathers
                                what the layers show together.
                            </p>
                            <p className="mt-6 text-sm leading-6 text-pretty text-foreground">
                                The value of the narrative is contextual
                                reading: seeing a team, a player, or a game
                                within the layers around it. That is different
                                from ranking, predicting, or proving cause and
                                effect.
                            </p>
                        </div>

                        <div className="space-y-4 leading-7 text-pretty text-muted-foreground">
                            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                                What the data can help you examine
                            </h3>
                            <p>
                                Franchise entries show identity and league
                                placement: the name, code, city, logo,
                                conference, and division of a team. Player
                                profiles show the details available for an
                                individual, including position, team
                                affiliation, measurements, background, and
                                experience. Dated game entries show a matchup,
                                its recorded status, the venue when provided,
                                and the score when points exist.
                            </p>
                            <p>
                                Read together, those fields help you ask better
                                questions. You can see how a player is listed
                                within the league structure, or how a matchup on
                                a given date sits alongside the teams involved.
                                The evidence is descriptive.
                            </p>
                            <div className="border-t border-border/70 pt-4">
                                <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                                    What the data does not claim
                                </h3>
                                <p className="mt-3">
                                    CourtVision does not rank teams, measure
                                    player performance, prove that one factor
                                    caused a result, or predict future games.
                                    Missing profile details, absent scores, and
                                    unavailable dates are left as gaps; they are
                                    not filled with guesses. Any interpretation
                                    beyond the record belongs in your own
                                    analysis.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-labelledby="closing-threads-heading">
                    <div className="max-w-2xl">
                        <h2
                            id="closing-threads-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                        >
                            Follow a thread back into the narrative
                        </h2>
                        <p className="mt-4 leading-7 text-pretty text-muted-foreground">
                            Each chapter remains a working reference. Return to
                            the layer that raised your next question, or compare
                            it with another.
                        </p>
                    </div>

                    <div className="mt-10 grid gap-x-8 gap-y-8 md:grid-cols-3">
                        {threads.map((thread) => (
                            <InsightCard
                                key={thread.title}
                                icon={thread.icon}
                                title={thread.title}
                                description={thread.description}
                                href={thread.href}
                                linkLabel={thread.linkLabel}
                            />
                        ))}
                    </div>
                </section>

                <section
                    aria-labelledby="closing-workspace-heading"
                    className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start"
                >
                    <div>
                        <h2
                            id="closing-workspace-heading"
                            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                        >
                            Turn the narrative into your own analysis
                        </h2>
                        <p className="mt-4 max-w-2xl leading-7 text-pretty text-muted-foreground">
                            The five public chapters are open to everyone. When
                            a connection between a team, a player, and a game is
                            worth keeping, My Analyses gives you a private place
                            to write it down, revisit it, and revise it.
                        </p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            {auth.user ? (
                                <Button size="lg" asChild>
                                    <Link href={analyses()} prefetch>
                                        <LockKeyhole
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        Open My Analyses
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    {/* @chisel-registration */}
                                    <Button size="lg" asChild>
                                        <Link href={register()}>
                                            Create account
                                            <ArrowRight
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        </Link>
                                    </Button>
                                    {/* @end-chisel-registration */}
                                    <Button size="lg" variant="outline" asChild>
                                        <Link href={login()}>
                                            Log in to your workspace
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>

                    <aside>
                        <h3 className="font-display text-lg font-semibold tracking-tight text-balance">
                            Private by default
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-pretty text-muted-foreground">
                            League data loads on demand, and every saved
                            analysis is private to your account.
                        </p>
                    </aside>
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous chapter · Games',
                        title: 'The games: where performance meets the scoreboard',
                        href: games(),
                        context:
                            'Return to the dated scoreboard, scores, and game statuses.',
                    }}
                    next={{
                        label: 'Back to the beginning · Opening',
                        title: 'What makes a basketball result mean something?',
                        href: home(),
                        context:
                            'Start the five-chapter narrative again from the central question.',
                    }}
                />
            </div>
        </>
    );
}
