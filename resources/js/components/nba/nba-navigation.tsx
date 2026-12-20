import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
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
import type { NavItem } from '@/types';

const narrativeItems: NavItem[] = [
    { title: 'Opening', href: home() },
    { title: 'Teams', href: teams() },
    { title: 'Players', href: players() },
    { title: 'Games', href: games() },
    { title: 'Conclusion', href: conclusion() },
];

export default function NbaNavigation() {
    const { auth, name } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const [mobileOpen, setMobileOpen] = useState(false);

    const closeMobile = () => setMobileOpen(false);

    const linkClasses = (href: NavItem['href']) => {
        const active = isCurrentUrl(href);

        return cn(
            'relative flex items-center text-sm font-medium transition-colors',
            active
                ? 'text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary'
                : 'text-muted-foreground hover:text-foreground',
        );
    };

    return (
        <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
                <Link
                    href={home()}
                    prefetch
                    className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg"
                >
                    <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                        <AppLogoIcon className="size-5" />
                    </span>
                    <span className="text-base font-semibold tracking-tight">
                        {name}
                    </span>
                </Link>

                <nav
                    aria-label="Narrative chapters"
                    className="ml-4 hidden gap-6 self-stretch lg:flex"
                >
                    {narrativeItems.map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            prefetch
                            className={linkClasses(item.href)}
                            aria-current={
                                isCurrentUrl(item.href) ? 'page' : undefined
                            }
                        >
                            {item.title}
                        </Link>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    {auth.user ? (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                asChild
                                className="hidden sm:inline-flex"
                            >
                                <Link href={dashboard()} prefetch>
                                    Dashboard
                                </Link>
                            </Button>
                            <Button
                                size="sm"
                                asChild
                                className="hidden sm:inline-flex"
                            >
                                <Link href={analyses()} prefetch>
                                    My Analyses
                                </Link>
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                asChild
                                className="hidden sm:inline-flex"
                            >
                                <Link href={login()}>Log in</Link>
                            </Button>
                            {/* @chisel-registration */}
                            <Button
                                size="sm"
                                asChild
                                className="hidden sm:inline-flex"
                            >
                                <Link href={register()}>Create account</Link>
                            </Button>
                            {/* @end-chisel-registration */}
                        </>
                    )}

                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                className="lg:hidden"
                                aria-label="Open navigation menu"
                            >
                                <Menu aria-hidden="true" className="size-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="flex w-80 max-w-[calc(100vw-0.75rem)] flex-col bg-background"
                        >
                            <SheetHeader className="border-b border-border/70 px-5 py-4 text-left">
                                <SheetTitle className="sr-only">
                                    CourtVision navigation
                                </SheetTitle>
                                <Link
                                    href={home()}
                                    onClick={closeMobile}
                                    className="flex min-h-11 items-center gap-2"
                                >
                                    <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                                        <AppLogoIcon className="size-4.5" />
                                    </span>
                                    <span className="font-semibold tracking-tight">
                                        {name}
                                    </span>
                                </Link>
                            </SheetHeader>

                            <nav
                                aria-label="Mobile narrative chapters"
                                className="flex flex-1 flex-col gap-1 px-4 py-4"
                            >
                                {narrativeItems.map((item) => {
                                    const active = isCurrentUrl(item.href);

                                    return (
                                        <Link
                                            key={item.title}
                                            href={item.href}
                                            prefetch
                                            onClick={closeMobile}
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                            className={cn(
                                                'flex min-h-11 items-center rounded-lg px-3 text-base font-medium transition-colors',
                                                active
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                                            )}
                                        >
                                            {item.title}
                                        </Link>
                                    );
                                })}

                                {auth.user && (
                                    <>
                                        <div className="my-3 h-px bg-border" />
                                        <Link
                                            href={dashboard()}
                                            prefetch
                                            onClick={closeMobile}
                                            className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                        >
                                            Dashboard
                                        </Link>
                                    </>
                                )}
                            </nav>

                            <div className="grid gap-2 border-t border-border/70 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                                {auth.user ? (
                                    <Button asChild>
                                        <Link
                                            href={analyses()}
                                            onClick={closeMobile}
                                        >
                                            Open My Analyses
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant="outline" asChild>
                                            <Link
                                                href={login()}
                                                onClick={closeMobile}
                                            >
                                                Log in
                                            </Link>
                                        </Button>
                                        {/* @chisel-registration */}
                                        <Button asChild>
                                            <Link
                                                href={register()}
                                                onClick={closeMobile}
                                            >
                                                Create account
                                            </Link>
                                        </Button>
                                        {/* @end-chisel-registration */}
                                    </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
