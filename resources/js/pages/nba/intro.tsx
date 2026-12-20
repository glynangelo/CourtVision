import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Building2,
    CalendarDays,
    Layers,
    NotebookPen,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { InsightCard, NarrativeHero } from '@/components/nba/narrative-ui';
import { Button } from '@/components/ui/button';
import { conclusion, games, players, teams } from '@/routes';

const stages = [
    {
        index: '01',
        title: 'Opening',
        summary: 'The central question and the route ahead',
        href: null,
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
        summary: 'Dated matchups, scores, and game status',
        href: games(),
    },
    {
        index: '05',
        title: 'Conclusion',
        summary: 'What the three layers show together',
        href: conclusion(),
    },
];

const roadmap = [
    {
        title: 'Teams',
        href: teams(),
        icon: Building2,
        description:
            'Begin with the organizations: how franchises are identified, where they sit in conference and division structure, and what a team entry can and cannot tell you.',
    },
    {
        title: 'Players',
        href: players(),
        icon: Users,
        description:
            'Move from organizations to individuals. Player lookup brings together position, team affiliation, physical details, and background, one profile at a time.',
    },
    {
        title: 'Games',
        href: games(),
        icon: CalendarDays,
        description:
            'See how teams and players meet on a specific date. The scoreboard shows matchups, game status, venue, and scores when the data provides them.',
    },
    {
        title: 'Conclusion',
        href: conclusion(),
        icon: BookOpen,
        description:
            'Close the loop with a synthesis of what the three layers show together, where the data stops, and where your own analyses begin.',
    },
];

const principles = [
    {
        title: 'Read in layers',
        description:
            'Each chapter focuses on one layer of the league, then points back to how it connects with the others.',
        icon: Layers,
    },
    {
        title: 'Stick to the record',
        description:
            'Entries rely on the fields the league data returns. Missing profile details are marked as not provided, and unavailable dates are explained rather than filled in.',
        icon: ShieldCheck,
    },
    {
        title: 'Keep your own notes',
        description:
            'The narrative is public and open to read in any order. When you want to record observations of your own, My Analyses gives you a private place to keep them.',
        icon: NotebookPen,
    },
];

export default function NbaIntro() {
    return (
        <>
            <Head title="Inside the NBA" />

            <NarrativeHero
                eyebrow="Chapter 01 of 05 · Opening"
                title="What makes a basketball result mean something?"
                description="Inside the NBA follows one question across five chapters. The guide moves from the franchises that frame the league to the players inside them, then to the dated games where both meet, and closes with what the available data can and cannot show. Each chapter adds context that the next one builds on."
                aside={
                    <div>
                        <h2 className="font-display text-xl font-semibold tracking-tight text-balance">
                            Five chapters, one league
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-pretty text-muted-foreground">
                            Start with the question here, then move through
                            structure, people, and games before returning to
                            what they show together.
                        </p>
                        <ol className="mt-5 border-t border-border/70">
                            {stages.map((stage) =>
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
            >
                <Button size="lg" asChild>
                    <Link href={teams()} prefetch>
                        Start with the Teams chapter
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                    <Link href={conclusion()} prefetch>
                        Read the conclusion
                    </Link>
                </Button>
            </NarrativeHero>

            <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                <div className="max-w-2xl">
                    <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        What follows this opening
                    </h2>
                    <p className="mt-4 leading-7 text-pretty text-muted-foreground">
                        This opening sets the question. Teams and Players move
                        from organizations to individuals, Games puts both on a
                        calendar, and Conclusion brings the layers back
                        together. Read in order, or move directly to the chapter
                        you need.
                    </p>
                </div>

                <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
                    {roadmap.map((chapter) => (
                        <InsightCard
                            key={chapter.title}
                            icon={chapter.icon}
                            title={chapter.title}
                            description={chapter.description}
                            href={chapter.href}
                            linkLabel={`Open ${chapter.title}`}
                        />
                    ))}
                </div>
            </section>

            <section className="border-y border-border/60 bg-card/30">
                <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-20">
                    <div>
                        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                            A guide for reading the data, not predicting it
                        </h2>
                        <p className="mt-4 leading-7 text-pretty text-muted-foreground">
                            CourtVision connects what the league data shows
                            across teams, players, and games. It does not rank
                            franchises, grade players, or forecast results.
                            Where information is missing or a date is
                            unavailable, the interface says so.
                        </p>
                    </div>

                    <div className="grid gap-x-8 gap-y-8 sm:grid-cols-3">
                        {principles.map((principle) => (
                            <article key={principle.title}>
                                <principle.icon
                                    aria-hidden="true"
                                    className="size-4 text-muted-foreground"
                                />
                                <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-balance">
                                    {principle.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-pretty text-muted-foreground">
                                    {principle.description}
                                </p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                <div className="grid gap-8 border-t border-border/60 pt-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                    <div className="max-w-2xl">
                        <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                            Begin with the franchises
                        </h2>
                        <p className="mt-4 leading-7 text-pretty text-muted-foreground">
                            Teams is the first full chapter because every roster
                            and matchup inherits its setting: who is competing,
                            where they are based, and how the league groups
                            them. Carry one question forward: what does each new
                            layer add to the picture?
                        </p>
                    </div>
                    <Button size="lg" asChild className="shrink-0">
                        <Link href={teams()} prefetch>
                            Open the Teams chapter
                            <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                    </Button>
                </div>
            </section>
        </>
    );
}
