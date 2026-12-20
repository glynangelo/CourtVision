import { LockKeyhole } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b border-border/60 bg-background/85 px-4 backdrop-blur-xl transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-6">
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
                <div className="min-w-0 truncate text-sm font-medium">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            <Badge
                variant="outline"
                className="ml-auto hidden items-center gap-1.5 border-primary/30 bg-background text-primary sm:inline-flex"
            >
                <LockKeyhole aria-hidden="true" className="size-3" />
                Private workspace
            </Badge>
        </header>
    );
}
