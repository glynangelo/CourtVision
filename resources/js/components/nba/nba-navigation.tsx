import { Link, usePage } from '@inertiajs/react';
import { LockKeyhole, Menu } from 'lucide-react';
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
    { title: 'Overview', href: home() },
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

    const linkClasses = (href: NavItem['href']) =>
        cn(
            'rounded-full px-3 py-2 text-sm font-medium transition-colors',
            isCurrentUrl(href)
                ? 'bg-primary/15 text-primary'
                : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground',
        );

    return (
        <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
                <Link
                    href={home()}
                    prefetch
                    className="flex shrink-0 items-center gap-2.5"
                >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shadow-primary/25">
                        <AppLogoIcon className="size-5" />
                    </span>
                    <span className="flex flex-col leading-none">
                        <span className="text-base font-semibold tracking-tight">
                            {name}
                        </span>
                        <span className="mt-1 hidden text-[10px] font-medium tracking-[0.2em] text-muted-foreground uppercase sm:block">
                            NBA Analytics
                        </span>
                    </span>
                </Link>

                <nav
                    aria-label="Primary navigation"
                    className="ml-4 hidden items-center gap-1 lg:flex"
                >
                    {narrativeItems.map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            prefetch
                            className={linkClasses(item.href)}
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
                                <Link href={register()}>Get started</Link>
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
                                <Menu className="size-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="flex w-80 flex-col bg-background"
                        >
                            <SheetHeader className="border-b border-border/70 px-5 py-4 text-left">
                                <SheetTitle className="sr-only">
                                    CourtVision navigation
                                </SheetTitle>
                                <Link
                                    href={home()}
                                    onClick={closeMobile}
                                    className="flex items-center gap-2"
                                >
                                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                        <AppLogoIcon className="size-4.5" />
                                    </span>
                                    <span className="font-semibold tracking-tight">
                                        {name}
                                    </span>
                                </Link>
                            </SheetHeader>

                            <nav
                                aria-label="Mobile navigation"
                                className="flex flex-1 flex-col gap-1 px-4 py-4"
                            >
                                {narrativeItems.map((item) => (
                                    <Link
                                        key={item.title}
                                        href={item.href}
                                        prefetch
                                        onClick={closeMobile}
                                        className={cn(
                                            'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                                            isCurrentUrl(item.href)
                                                ? 'bg-primary/15 text-primary'
                                                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                                        )}
                                    >
                                        {item.title}
                                    </Link>
                                ))}

                                <div className="my-3 h-px bg-border" />

                                <Link
                                    href={analyses()}
                                    prefetch
                                    onClick={closeMobile}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                >
                                    <LockKeyhole className="size-4" />
                                    My Analyses
                                </Link>
                            </nav>

                            <div className="grid gap-2 border-t border-border/70 p-4">
                                {auth.user ? (
                                    <>
                                        <Button variant="outline" asChild>
                                            <Link
                                                href={dashboard()}
                                                onClick={closeMobile}
                                            >
                                                Dashboard
                                            </Link>
                                        </Button>
                                        <Button asChild>
                                            <Link
                                                href={analyses()}
                                                onClick={closeMobile}
                                            >
                                                My Analyses
                                            </Link>
                                        </Button>
                                    </>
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
                                                Create an account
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
