import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Badge } from '@/components/ui/badge';
import {
    analyses,
    conclusion,
    dashboard,
    games,
    home,
    login,
    players,
    register,
    teams,
} from '@/routes';

const exploreLinks = [
    { title: 'Overview', href: home() },
    { title: 'Teams', href: teams() },
    { title: 'Players', href: players() },
    { title: 'Games', href: games() },
    { title: 'Conclusion', href: conclusion() },
];

export default function NbaFooter() {
    const { auth, name } = usePage().props;

    return (
        <footer className="border-t border-border/70 bg-card/40">
            <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
                <div className="max-w-md">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-2.5"
                    >
                        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <AppLogoIcon className="size-5" />
                        </span>
                        <span className="text-lg font-semibold tracking-tight">
                            {name}
                        </span>
                    </Link>
                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                        A narrative NBA analytics platform that connects teams,
                        players, and games through data delivered by Laravel and
                        presented with React and Inertia.
                    </p>
                    <Badge
                        variant="outline"
                        className="mt-5 border-primary/30 bg-primary/10 text-primary"
                    >
                        Foundation preview · live data pending
                    </Badge>
                </div>

                <div>
                    <h2 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        The narrative
                    </h2>
                    <ul className="mt-4 space-y-2.5">
                        {exploreLinks.map((item) => (
                            <li key={item.title}>
                                <Link
                                    href={item.href}
                                    prefetch
                                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                                >
                                    {item.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h2 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                        Your workspace
                    </h2>
                    <ul className="mt-4 space-y-2.5">
                        {auth.user ? (
                            <>
                                <li>
                                    <Link
                                        href={dashboard()}
                                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        Dashboard
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={analyses()}
                                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        My Analyses
                                    </Link>
                                </li>
                            </>
                        ) : (
                            <>
                                <li>
                                    <Link
                                        href={login()}
                                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        Log in
                                    </Link>
                                </li>
                                {/* @chisel-registration */}
                                <li>
                                    <Link
                                        href={register()}
                                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        Create an account
                                    </Link>
                                </li>
                                {/* @end-chisel-registration */}
                                <li>
                                    <Link
                                        href={analyses()}
                                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        My Analyses
                                    </Link>
                                </li>
                            </>
                        )}
                    </ul>
                </div>
            </div>

            <div className="border-t border-border/60">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <p>
                        © {new Date().getFullYear()} {name}. NBA Analytics &
                        Insights.
                    </p>
                    <p>
                        Public narrative pages are open to everyone. Personal
                        analyses require an account.
                    </p>
                </div>
            </div>
        </footer>
    );
}
