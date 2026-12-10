import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { cn, resolveUrl } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

// Élément de menu avec compteur facultatif (ex. notifications non lues)
export type NavMainItem = NavItem & { badge?: number };

// Style commun des liens du menu latéral (charte INEC)
export function classesElementMenu(isActive: boolean) {
    return cn(
        'relative h-9 gap-3 rounded-md px-3 py-2 text-sm font-medium [&>svg]:size-[18px]',
        'text-sidebar-foreground transition-colors duration-150 ease-out',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!',
        isActive && [
            'bg-sidebar-accent text-sidebar-accent-foreground',
            'before:absolute before:top-1/2 before:left-0 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-sidebar-primary',
        ],
    );
}

export function NavMain({
    items = [],
    title,
}: {
    items: NavMainItem[];
    title: string;
}) {
    const page = usePage();

    return (
        <SidebarGroup className="px-0 py-0">
            <SidebarGroupLabel className="h-auto px-3 py-1 text-[11px] font-semibold tracking-wider text-sidebar-foreground uppercase">
                {title}
            </SidebarGroupLabel>

            <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
                {items.map((item) => {
                    const isActive = page.url.startsWith(resolveUrl(item.href));
                    const badge = item.badge ?? 0;

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={{ children: item.title }}
                                className={classesElementMenu(isActive)}
                            >
                                <Link
                                    href={item.href}
                                    prefetch
                                    aria-current={isActive ? 'page' : undefined}
                                >
                                    {item.icon && <item.icon aria-hidden />}
                                    <span>{item.title}</span>
                                    {badge > 0 && (
                                        <span
                                            className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sidebar-primary px-1 text-[11px] font-semibold text-sidebar-primary-foreground tabular-nums group-data-[collapsible=icon]:hidden"
                                            aria-label={`${badge} non lue${badge > 1 ? 's' : ''}`}
                                        >
                                            {badge > 99 ? '99+' : badge}
                                        </span>
                                    )}
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
