import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type LinkHref = NonNullable<InertiaLinkProps['href']>;

export function NarrativeHero({
    eyebrow,
    title,
    description,
    aside,
    children,
}: {
    eyebrow: string;
    title: ReactNode;
    description: string;
    aside?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <section className="border-b border-border/70">
            <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                <div
                    className={cn(
                        'grid gap-10',
                        aside &&
                            'lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start',
                    )}
                >
                    <div className="max-w-4xl min-w-0">
                        <p className="text-sm font-medium text-muted-foreground">
                            {eyebrow}
                        </p>
                        <h1 className="mt-5 font-display text-4xl leading-[0.98] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                            {title}
                        </h1>
                        <p className="mt-5 max-w-2xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg sm:leading-8">
                            {description}
                        </p>
                        {children && (
                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                {children}
                            </div>
                        )}
                    </div>

                    {aside && <div className="w-full min-w-0">{aside}</div>}
                </div>
            </div>
        </section>
    );
}

export function InsightCard({
    icon: Icon,
    title,
    description,
    href,
    linkLabel = 'Open chapter',
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    href?: LinkHref;
    linkLabel?: string;
}) {
    return (
        <article className="flex h-full flex-col">
            <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
            <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-balance">
                {title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-6 text-pretty text-muted-foreground">
                {description}
            </p>
            {href && (
                <div className="mt-5">
                    <Link
                        href={href}
                        prefetch
                        className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                    >
                        {linkLabel}
                        <ArrowRight
                            aria-hidden="true"
                            className="size-4 transition-transform group-hover:translate-x-0.5"
                        />
                    </Link>
                </div>
            )}
        </article>
    );
}

type PagerLink = {
    label: string;
    title: string;
    href: LinkHref;
    context?: string;
};

export function SectionPager({
    previous,
    next,
}: {
    previous?: PagerLink;
    next?: PagerLink;
}) {
    return (
        <nav
            aria-label="Narrative chapter navigation"
            className="grid gap-4 border-t border-border/70 pt-2 sm:grid-cols-2"
        >
            {previous ? (
                <Link
                    href={previous.href}
                    prefetch
                    className="group flex items-center gap-4 py-4 sm:pr-4"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center text-muted-foreground transition-colors group-hover:text-primary">
                        <ChevronLeft aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-muted-foreground">
                            {previous.label}
                        </span>
                        <span className="mt-1 block text-sm leading-snug font-medium text-pretty transition-colors group-hover:text-primary">
                            {previous.title}
                        </span>
                        {previous.context && (
                            <span className="mt-1 block text-xs leading-5 text-pretty text-muted-foreground">
                                {previous.context}
                            </span>
                        )}
                    </span>
                </Link>
            ) : (
                <span aria-hidden="true" />
            )}

            {next && (
                <Link
                    href={next.href}
                    prefetch
                    className="group flex items-center justify-end gap-4 py-4 text-right sm:col-start-2 sm:pl-4"
                >
                    <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-muted-foreground">
                            {next.label}
                        </span>
                        <span className="mt-1 block text-sm leading-snug font-medium text-pretty transition-colors group-hover:text-primary">
                            {next.title}
                        </span>
                        {next.context && (
                            <span className="mt-1 block text-xs leading-5 text-pretty text-muted-foreground">
                                {next.context}
                            </span>
                        )}
                    </span>
                    <span className="flex size-10 shrink-0 items-center justify-center text-muted-foreground transition-colors group-hover:text-primary">
                        <ChevronRight aria-hidden="true" className="size-4" />
                    </span>
                </Link>
            )}
        </nav>
    );
}
