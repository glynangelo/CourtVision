import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CalendarDays,
    ShieldCheck,
    Sparkles,
    Target,
    Users,
} from 'lucide-react';
import { InsightCard, NarrativeHero } from '@/components/nba/narrative-ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { conclusion, games, players, teams } from '@/routes';

const chapters = [
    {
        index: '01',
        title: 'Teams',
        subtitle: 'Understanding the competition',
        href: teams(),
        icon: Building2,
    },
    {
        index: '02',
        title: 'Players',
        subtitle: 'The athletes behind the game',
        href: players(),
        icon: Users,
    },
    {
        index: '03',
        title: 'Games',
        subtitle: 'Where performance becomes results',
        href: games(),
        icon: CalendarDays,
    },
];

const principles = [
    {
        title: 'Context first',
        description:
            'Numbers only mean something when they are connected to the organizations, athletes, and matchups they describe.',
        icon: Target,
    },
    {
        title: 'Evidence over noise',
        description:
            'CourtVision is designed to present verified data clearly rather than fill space with assumptions or manufactured statistics.',
        icon: ShieldCheck,
    },
    {
        title: 'A workspace for your conclusions',
        description:
            'The public narrative explains the league. The protected My Analyses area is reserved for your own saved perspectives.',
        icon: Sparkles,
    },
];

export default function NbaIntro() {
    return (
        <>
            <Head title="Inside the NBA" />

            <NarrativeHero
                eyebrow="Inside the NBA · Foundation preview"
                title={
                    <>
                        Basketball is a story told in{' '}
                        <span className="text-primary">three layers.</span>
                    </>
                }
                description="CourtVision brings teams, players, and games into one guided narrative—so performance is understood in context, not as an isolated number. Explore how organizations set the stage, athletes shape the action, and games turn preparation into results."
                aside={
                    <Card className="border-border/70 bg-card/80 shadow-2xl shadow-black/10 backdrop-blur">
                        <CardHeader>
                            <div className="flex items-center justify-between gap-3">
                                <Badge variant="secondary">Narrative map</Badge>
                                <span className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                                    3 chapters
                                </span>
                            </div>
                            <CardTitle className="mt-3 text-xl tracking-tight">
                                One league, three perspectives
                            </CardTitle>
                            <CardDescription className="leading-6">
                                Follow the story from organizations to athletes
                                to results.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2.5">
                            {chapters.map((chapter) => (
                                <Link
                                    key={chapter.index}
                                    href={chapter.href}
                                    prefetch
                                    className="group flex items-center gap-3 rounded-lg border border-border/70 bg-background/40 p-3 transition-colors hover:border-primary/45 hover:bg-background/70"
                                >
                                    <span className="font-mono text-xs text-primary">
                                        {chapter.index}
                                    </span>
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/12 text-primary ring-1 ring-primary/20">
                                        <chapter.icon className="size-4" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-medium">
                                            {chapter.title}
                                        </span>
                                        <span className="block truncate text-xs text-muted-foreground">
                                            {chapter.subtitle}
                                        </span>
                                    </span>
                                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                                </Link>
                            ))}
                        </CardContent>
                    </Card>
                }
            >
                <Button size="lg" asChild>
                    <Link href={teams()} prefetch>
                        Start with the Teams
                        <ArrowRight className="size-4" />
                    </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                    <Link href={conclusion()} prefetch>
                        See the bigger picture
                    </Link>
                </Button>
            </NarrativeHero>

            <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                <div className="max-w-2xl">
                    <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                        How the narrative unfolds
                    </p>
                    <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                        Three chapters, one connected game
                    </h2>
                    <p className="mt-4 leading-7 text-muted-foreground">
                        Each chapter adds a new layer to the same story. Read
                        them in order, or move directly to the perspective you
                        want to examine first.
                    </p>
                </div>

                <div className="mt-10 grid gap-5 md:grid-cols-3">
                    {chapters.map((chapter) => (
                        <InsightCard
                            key={chapter.index}
                            index={chapter.index}
                            icon={chapter.icon}
                            title={chapter.title}
                            description={
                                chapter.index === '01'
                                    ? 'Begin with the franchises, their identities, and the competitive structure that frames every season.'
                                    : chapter.index === '02'
                                      ? 'Move from organizations to the athletes whose skills, roles, and decisions shape each possession.'
                                      : 'Bring the perspectives together by examining how matchups and results reveal performance over time.'
                            }
                            href={chapter.href}
                            linkLabel={`Open ${chapter.title}`}
                        />
                    ))}
                </div>
            </section>

            <section className="border-y border-border/60 bg-card/30">
                <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-20">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            The CourtVision approach
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                            A clear story behind the data
                        </h2>
                        <p className="mt-4 leading-7 text-muted-foreground">
                            CourtVision is being built as a narrative analytics
                            platform: Laravel handles the data and access rules,
                            while React and Inertia deliver a responsive,
                            distraction-free reading experience.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        {principles.map((principle) => (
                            <Card
                                key={principle.title}
                                className="border-border/70 bg-background/50 shadow-none"
                            >
                                <CardHeader>
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/20">
                                        <principle.icon className="size-5" />
                                    </span>
                                    <CardTitle className="mt-3 text-base">
                                        {principle.title}
                                    </CardTitle>
                                    <CardDescription className="leading-6">
                                        {principle.description}
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-card to-card p-6 sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
                    <div className="max-w-2xl">
                        <Badge
                            variant="outline"
                            className="border-primary/35 bg-primary/10 text-primary"
                        >
                            Conclusion
                        </Badge>
                        <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                            Understanding the bigger picture
                        </h2>
                        <p className="mt-4 leading-7 text-muted-foreground">
                            Teams create the context, players shape the action,
                            and games reveal the result. Bring the three
                            perspectives together to see why no single layer
                            tells the whole story.
                        </p>
                    </div>
                    <Button size="lg" asChild className="mt-7 shrink-0 lg:mt-0">
                        <Link href={conclusion()} prefetch>
                            Read the conclusion
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </div>
            </section>
        </>
    );
}
