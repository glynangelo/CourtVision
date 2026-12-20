import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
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
    { title: 'Opening', href: home() },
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
                        className="inline-flex min-h-11 items-center gap-2.5"
                    >
                        <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                            <AppLogoIcon className="size-5" />
                        </span>
                        <span className="text-lg font-semibold tracking-tight">
                            {name}
                        </span>
                    </Link>
                    <p className="mt-4 text-sm leading-6 text-muted-foreground">
                        A guided NBA analytics platform connecting teams,
                        players, and games through clear data and context.
                    </p>
                </div>

                <nav aria-labelledby="footer-narrative-heading">
                    <h2
                        id="footer-narrative-heading"
                        className="font-display text-base font-semibold tracking-tight text-foreground"
                    >
                        The narrative
                    </h2>
                    <ul className="mt-3 space-y-1">
                        {exploreLinks.map((item) => (
                            <li key={item.title}>
                                <Link
                                    href={item.href}
                                    prefetch
                                    className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary sm:min-h-9"
                                >
                                    {item.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <nav aria-labelledby="footer-workspace-heading">
                    <h2
                        id="footer-workspace-heading"
                        className="font-display text-base font-semibold tracking-tight text-foreground"
                    >
                        {auth.user ? 'Your workspace' : 'Get started'}
                    </h2>
                    <ul className="mt-3 space-y-1">
                        {auth.user ? (
                            <>
                                <li>
                                    <Link
                                        href={dashboard()}
                                        prefetch
                                        className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary sm:min-h-9"
                                    >
                                        Dashboard
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={analyses()}
                                        prefetch
                                        className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary sm:min-h-9"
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
                                        className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary sm:min-h-9"
                                    >
                                        Log in
                                    </Link>
                                </li>
                                {/* @chisel-registration */}
                                <li>
                                    <Link
                                        href={register()}
                                        className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary sm:min-h-9"
                                    >
                                        Create account
                                    </Link>
                                </li>
                                {/* @end-chisel-registration */}
                            </>
                        )}
                    </ul>
                </nav>
            </div>

            <div className="border-t border-border/60">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <p>
                        © {new Date().getFullYear()} {name}. NBA analytics and
                        context for curious fans.
                    </p>
                    <p>
                        The narrative is free to explore. Your saved analyses
                        stay private to your account.
                    </p>
                </div>
            </div>
        </footer>
    );
}
