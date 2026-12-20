import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';

export function NavMain({
    items,
    label = 'Platform',
    className,
}: {
    items: NavItem[];
    label?: string;
    className?: string;
}) {
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <SidebarGroup
            role="navigation"
            aria-label={label}
            className={cn('px-2 py-1.5', className)}
        >
            <SidebarGroupLabel asChild>
                <h2 className="mb-1 flex h-7 items-center px-2 text-xs font-medium text-sidebar-foreground/70">
                    {label}
                </h2>
            </SidebarGroupLabel>

            <SidebarMenu className="gap-0.5">
                {items.map((item) => {
                    const active =
                        item.activeMatch === 'prefix'
                            ? isCurrentOrParentUrl(item.href)
                            : isCurrentUrl(item.href);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={active}
                                tooltip={{ children: item.title }}
                                className={cn(
                                    'group/menu-button relative h-11 rounded-lg px-2.5 py-2 text-sm font-medium text-sidebar-foreground/75 transition-colors lg:h-9',
                                    'hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                                    'data-[active=true]:bg-sidebar-accent data-[active=true]:font-semibold data-[active=true]:text-sidebar-accent-foreground',
                                    "before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-sidebar-primary before:opacity-0 before:transition-opacity before:content-['']",
                                    'data-[active=true]:before:opacity-100',
                                    'group-data-[collapsible=icon]:justify-center',
                                    'group-data-[collapsible=icon]:before:hidden',
                                )}
                            >
                                <Link
                                    href={item.href}
                                    prefetch
                                    aria-current={active ? 'page' : undefined}
                                >
                                    {item.icon && (
                                        <item.icon
                                            aria-hidden="true"
                                            className={cn(
                                                'size-4 shrink-0 transition-colors',
                                                active
                                                    ? 'text-sidebar-primary'
                                                    : 'text-sidebar-foreground/55 group-hover/menu-button:text-sidebar-foreground',
                                            )}
                                        />
                                    )}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
