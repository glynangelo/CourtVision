import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
        <section className="relative border-b border-border/60">
            <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
                <div
                    className={cn(
                        'grid gap-12',
                        aside &&
                            'lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-end',
                    )}
                >
                    <div className="max-w-3xl">
                        <Badge
                            variant="outline"
                            className="border-primary/35 bg-primary/10 tracking-[0.18em] text-primary uppercase"
                        >
                            {eyebrow}
                        </Badge>
                        <h1 className="mt-6 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                            {title}
                        </h1>
                        <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                            {description}
                        </p>
                        {children && (
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                {children}
                            </div>
                        )}
                    </div>

                    {aside && <div className="w-full">{aside}</div>}
                </div>
            </div>
        </section>
    );
}

export function InsightCard({
    icon: Icon,
    index,
    title,
    description,
    href,
    linkLabel = 'Explore section',
}: {
    icon: LucideIcon;
    index?: string;
    title: string;
    description: string;
    href?: LinkHref;
    linkLabel?: string;
}) {
    return (
        <Card className="group h-full border-border/70 bg-card/70 shadow-none transition-colors hover:border-primary/45">
            <CardHeader className="flex-1">
                <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/20">
                        <Icon className="size-5" />
                    </span>
                    {index && (
                        <span className="font-mono text-xs tracking-[0.2em] text-muted-foreground/70">
                            {index}
                        </span>
                    )}
                </div>
                <CardTitle className="mt-4 text-xl tracking-tight">
                    {title}
                </CardTitle>
                <CardDescription className="leading-6">
                    {description}
                </CardDescription>
            </CardHeader>
            {href && (
                <CardContent className="mt-auto">
                    <Link
                        href={href}
                        prefetch
                        className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                    >
                        {linkLabel}
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </CardContent>
            )}
        </Card>
    );
}

export function SectionPager({
    previous,
    next,
}: {
    previous?: { label: string; title: string; href: LinkHref };
    next?: { label: string; title: string; href: LinkHref };
}) {
    return (
        <nav
            aria-label="Narrative section navigation"
            className="grid gap-4 border-t border-border/60 pt-8 sm:grid-cols-2"
        >
            {previous ? (
                <Link
                    href={previous.href}
                    prefetch
                    className="group flex items-center gap-4 rounded-xl border border-border/70 bg-card/60 p-4 transition-colors hover:border-primary/50 hover:bg-card"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary">
                        <ChevronLeft className="size-4" />
                    </span>
                    <span className="min-w-0">
                        <span className="block text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            {previous.label}
                        </span>
                        <span className="mt-1 block truncate text-sm font-medium">
                            {previous.title}
                        </span>
                    </span>
                </Link>
            ) : (
                <span aria-hidden="true" />
            )}

            {next && (
                <Link
                    href={next.href}
                    prefetch
                    className="group flex items-center justify-end gap-4 rounded-xl border border-border/70 bg-card/60 p-4 text-right transition-colors hover:border-primary/50 hover:bg-card sm:col-start-2"
                >
                    <span className="min-w-0">
                        <span className="block text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            {next.label}
                        </span>
                        <span className="mt-1 block truncate text-sm font-medium">
                            {next.title}
                        </span>
                    </span>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary">
                        <ChevronRight className="size-4" />
                    </span>
                </Link>
            )}
        </nav>
    );
}
