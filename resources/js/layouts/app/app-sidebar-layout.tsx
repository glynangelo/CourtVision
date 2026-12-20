import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { SkipToContent } from '@/components/skip-to-content';
import { WorkspaceFooter } from '@/components/workspace-footer';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell>
            <SkipToContent />
            <AppSidebar />
            <AppContent
                id="main-content"
                tabIndex={-1}
                className="isolate min-w-0 overflow-x-clip"
            >
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
                <WorkspaceFooter />
            </AppContent>
        </AppShell>
    );
}
