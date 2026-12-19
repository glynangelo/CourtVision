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
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={narrativeNavItems} label="The narrative" />
                <NavMain items={workspaceNavItems} label="Your workspace" />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
