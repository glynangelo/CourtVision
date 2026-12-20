import type { ReactNode } from 'react';
import NbaFooter from '@/components/nba/nba-footer';
import NbaNavigation from '@/components/nba/nba-navigation';
import { SkipToContent } from '@/components/skip-to-content';

export default function NbaLayout({ children }: { children: ReactNode }) {
    return (
        <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
            <SkipToContent />

            <NbaNavigation />

            <main id="main-content" tabIndex={-1} className="flex-1">
                {children}
            </main>

            <NbaFooter />
        </div>
    );
}
