import { Head } from '@inertiajs/react';
import { CalendarDays, Clock, Layers, TrendingUp } from 'lucide-react';
import {
    DataPlaceholder,
    InsightCard,
    NarrativeHero,
    SectionPager,
} from '@/components/nba/narrative-ui';
import { conclusion, players } from '@/routes';

const focusAreas = [
    {
        icon: CalendarDays,
        title: 'Matchups & results',
        description:
            'Games connect two teams and their players in a single event. Date-based listings will make it possible to see who played, when, and how the scoreboard settled.',
    },
    {
        icon: Clock,
        title: 'Game state & timeline',
        description:
            'Status, periods, and arena details provide the structure around a result. They remind us that a final score is the end of a process, not an isolated event.',
    },
    {
        icon: TrendingUp,
        title: 'Patterns over time',
        description:
            'When verified historical data is available within plan limits, patterns across games can add depth without inventing trends the data does not support.',
    },
];

export default function NbaGames() {
    return (
        <>
            <Head title="The Games: Where Performance Becomes Results" />

            <NarrativeHero
                eyebrow="Section 03 · Games"
                title="The Games: Where Performance Becomes Results"
                description="Teams provide structure and players provide execution, but the game is where both are tested. Every matchup turns preparation, roles, and decisions into a result that can be examined."
            />

            <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <section className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                            Where the story meets the scoreboard
                        </p>
                        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                            The game as the meeting point
                        </h2>
                    </div>
                    <div className="space-y-4 leading-7 text-muted-foreground">
                        <p>
                            A single game connects everything that comes before
                            it: the identity and structure of two teams, the
                            roles of the players on the floor, and the decisions
                            made possession by possession.
                        </p>
                        <p>
                            CourtVision will present game data with the same
                            discipline as the earlier chapters. Data
                            availability will follow the verified API plan—so
                            the interface will be clear about what is available,
                            what is cached, and what is not.
                        </p>
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <Layers className="size-4 text-primary" />
                            <span>
                                Next, bring teams, players, and games together
                                in the conclusion.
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
                            Three ways to read a game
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
                        title="Games data workspace"
                        description="Date-based game listings, scores, and status views will appear here after the verified Games endpoint is connected through Laravel. Historical views will respect the access limits of the active API plan."
                        items={[
                            'Date-based game listings',
                            'Scores & game status',
                            'Plan-aware data notices',
                        ]}
                    />
                </section>

                <SectionPager
                    previous={{
                        label: 'Previous section',
                        title: 'The Players: The Athletes Behind the Game',
                        href: players(),
                    }}
                    next={{
                        label: 'Next section',
                        title: 'Understanding the Bigger Picture',
                        href: conclusion(),
                    }}
                />
            </div>
        </>
    );
}
