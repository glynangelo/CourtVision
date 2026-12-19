import { Head } from '@inertiajs/react';
import { Activity, ClipboardList, Target, Users } from 'lucide-react';
import {
    DataPlaceholder,
    InsightCard,
    NarrativeHero,
    SectionPager,
} from '@/components/nba/narrative-ui';
import { games, teams } from '@/routes';

const focusAreas = [
    {
        icon: Users,
        title: 'Player profiles',
        description:
            'Names, physical details, experience, and positions help turn a roster list into a set of recognizable athletes with distinct backgrounds.',
    },
    {
        icon: Target,
        title: 'Roles & responsibilities',
        description:
            'Basketball depends on different skills working together. Position and role give us a lens for understanding how a player fits into a team.',
    },
    {
        icon: Activity,
        title: 'Performance context',
        description:
            'Where verified statistics are available, this chapter will add player-level evidence—always alongside the role and team context that shapes it.',
    },
];

export default function NbaPlayers() {
    return (
        <>
            <Head title="The Players: The Athletes Behind the Game" />

            <NarrativeHero
                eyebrow="Section 02 · Players"
                title="The Players: The Athletes Behind the Game"
                description="Teams set the stage, but players make the action. Behind every possession are athletes with different roles, skills, and responsibilities, all operating inside the context of a team."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            From organizations to individuals
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            The athletes inside the system
                        </h2>
                    </div>
                    <div className="space-y-4 leading-7 text-muted-foreground">
                        <p>
                            A roster is not simply a list of names. Each player
                            brings a position, a role, and a path into the
                            league. Understanding those details helps explain
                            why players are asked to do different jobs on the
                            floor.
                        </p>
                        <p>
                            In this chapter, the team perspective remains
                            visible. A player&apos;s contribution is best
                            understood alongside the organization and system
                            that surround them.
                        </p>
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <ClipboardList className="size-4 text-primary" />
                            <span>
                                Next, see how player and team performance meet
                                in the game itself.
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
                            Three dimensions of the athlete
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
                        title="Players data workspace"
                        description="Player profiles and roster views will appear here after the verified Players endpoint is connected through Laravel. Missing or optional details—such as player images or limited statistics—will be handled gracefully rather than treated as required."
                        items={[
                            'Player profile lookup',
                            'Team-linked roster view',
                            'Graceful media fallbacks',
                        ]}
                    />
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous section',
                        title: 'The Teams: Understanding the Competition',
                        href: teams(),
                    }}
                    next={{
                        label: 'Next section',
                        title: 'The Games: Where Performance Becomes Results',
                        href: games(),
                    }}
                />
            </div>
        </>
    );
}
