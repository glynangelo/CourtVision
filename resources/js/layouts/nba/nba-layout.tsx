import type { ReactNode } from 'react';
import NbaFooter from '@/components/nba/nba-footer';
import NbaNavigation from '@/components/nba/nba-navigation';

export default function NbaLayout({ children }: { children: ReactNode }) {
    return (
        <div className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.16),transparent_62%)]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:56px_56px] opacity-[0.035]"
            />

            <NbaNavigation />

            <main className="flex-1">{children}</main>

            <NbaFooter />
        </div>
    );
}
