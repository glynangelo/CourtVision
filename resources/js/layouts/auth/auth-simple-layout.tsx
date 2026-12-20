import { Link } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { SkipToContent } from '@/components/skip-to-content';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const highlights = [
    'Read a guided narrative across teams, players, and games.',
    'Keep private scouting notes in your own analysis library.',
    'Move between chapters without losing your place.',
];

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <SkipToContent />
            <aside className="relative hidden overflow-hidden border-r border-border/60 bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-10">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-primary-foreground/10 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-primary-foreground/10 blur-3xl"
                />

                <Link
                    href={home()}
                    className="relative inline-flex w-fit items-center gap-2.5 rounded-md"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/15 text-primary-foreground ring-1 ring-primary-foreground/25">
                        <AppLogoIcon className="size-5" />
                    </span>
                    <span className="text-lg font-semibold tracking-tight">
                        CourtVision
                    </span>
                </Link>

                <div className="relative max-w-md">
                    <p className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance">
                        The story behind the box score.
                    </p>
                    <ul className="mt-8 space-y-3">
                        {highlights.map((item) => (
                            <li
                                key={item}
                                className="flex items-start gap-3 text-sm leading-6 text-primary-foreground"
                            >
                                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
                                    <ShieldCheck
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative text-xs text-primary-foreground">
                    Public narrative, private notes.
                </p>
            </aside>

            <main
                id="main-content"
                tabIndex={-1}
                className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-10"
            >
                <div className="w-full max-w-md">
                    <div className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
                        <div className="mb-7 flex flex-col gap-2 text-left">
                            <Link
                                href={home()}
                                className="mb-2 inline-flex w-fit items-center gap-2 rounded-md lg:hidden"
                            >
                                <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <AppLogoIcon className="size-4.5" />
                                </span>
                                <span className="font-semibold tracking-tight">
                                    CourtVision
                                </span>
                            </Link>
                            <h1 className="font-display text-2xl font-semibold tracking-tight">
                                {title}
                            </h1>
                            <p className="text-sm leading-6 text-muted-foreground">
                                {description}
                            </p>
                        </div>
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
}
