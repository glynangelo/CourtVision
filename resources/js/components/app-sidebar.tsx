import { Link } from '@inertiajs/react';
import {
    Building2,
    CalendarDays,
    ClipboardList,
    Home,
    LayoutGrid,
    Trophy,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar';
import {
    analyses,
    conclusion,
    dashboard,
    games,
    home,
    players,
    teams,
} from '@/routes';
import type { NavItem } from '@/types';

const narrativeNavItems: NavItem[] = [
    {
        title: 'Overview',
        href: home(),
        icon: Home,
    },
    {
        title: 'Teams',
        href: teams(),
        icon: Building2,
    },
    {
        title: 'Players',
        href: players(),
        icon: Users,
    },
    {
        title: 'Games',
        href: games(),
        icon: CalendarDays,
    },
    {
        title: 'Conclusion',
        href: conclusion(),
        icon: Trophy,
    },
];

const workspaceNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'My Analyses',
        href: analyses(),
        icon: ClipboardList,
        activeMatch: 'prefix',
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="gap-0 border-b border-sidebar-border/60 px-3 py-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="rounded-lg px-1.5 transition-colors hover:bg-sidebar-accent/50 focus-visible:bg-sidebar-accent/50"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={narrativeNavItems} label="The narrative" />
                <NavMain
                    items={workspaceNavItems}
                    label="Your workspace"
                    className="mt-1 border-t border-sidebar-border/60 pt-3 group-data-[collapsible=icon]:mt-0 group-data-[collapsible=icon]:border-t-0 group-data-[collapsible=icon]:pt-1.5"
                />
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/60">
                <NavUser />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
