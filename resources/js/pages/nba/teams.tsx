import { Head } from '@inertiajs/react';
import { Building2, Layers, Map, TrendingUp } from 'lucide-react';
import {
    DataPlaceholder,
    InsightCard,
    NarrativeHero,
    SectionPager,
} from '@/components/nba/narrative-ui';
import { home, players } from '@/routes';

const focusAreas = [
    {
        icon: Building2,
        title: 'Franchise identity',
        description:
            'Team names, codes, cities, and visual marks give every organization a recognizable identity before a single possession is played.',
    },
    {
        icon: Map,
        title: 'Conference & division context',
        description:
            'The league is organized into conferences and divisions. That structure shapes rivalries, schedules, and the path through a season.',
    },
    {
        icon: TrendingUp,
        title: 'Team performance profile',
        description:
            'Once verified team data is connected, this chapter will add team-level context without reducing a franchise to one number.',
    },
];

export default function NbaTeams() {
    return (
        <>
            <Head title="The Teams: Understanding the Competition" />

            <NarrativeHero
                eyebrow="Section 01 · Teams"
                title="The Teams: Understanding the Competition"
                description="Every game starts with an organization. Before we look at individual players or final scores, we need to understand who is competing—and the structure that frames the contest."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            Why teams come first
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            The context behind every matchup
                        </h2>
                    </div>
                    <div className="space-y-4 leading-7 text-muted-foreground">
                        <p>
                            A team is more than a name on a schedule. It is a
                            franchise with a history, a home city, a visual
                            identity, and a place in the league&apos;s
                            conference and division structure.
                        </p>
                        <p>
                            Starting here gives the rest of the narrative its
                            footing. Once we know the organizations, the roles
                            of players and the outcomes of games become easier
                            to read in context.
                        </p>
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <Layers className="size-4 text-primary" />
                            <span>
                                Next, follow the chapter into the athletes who
                                execute the game plan.
                            </span>
                        </div>
                    </div>
                </section>

                <section>
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            What this chapter will examine
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            Three ways to look at a franchise
                        </h2>
                    </div>

                    <div className="mt-8 grid gap-5 md:grid-cols-3">
                        {focusAreas.map((area) => (
                            <InsightCard
                                key={area.title}
                                icon={area.icon}
                                title={area.title}
                                description={area.description}
                            />
                        ))}
                    </div>
                </section>

                <section>
                    <DataPlaceholder
                        title="Teams data workspace"
                        description="Team profiles, logos, and conference and division filters will appear here after the verified Teams endpoint is connected through Laravel. No live NBA data is loaded during this foundation phase."
                        items={[
                            'Team directory',
                            'Conference & division filters',
                            'Team detail workspace',
                        ]}
                    />
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous',
                        title: 'Inside the NBA',
                        href: home(),
                    }}
                    next={{
                        label: 'Next section',
                        title: 'The Players: The Athletes Behind the Game',
                        href: players(),
                    }}
                />
            </div>
        </>
    );
}
