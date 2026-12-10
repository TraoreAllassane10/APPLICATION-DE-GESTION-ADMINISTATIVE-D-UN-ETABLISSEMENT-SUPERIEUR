import { Breadcrumbs } from '@/components/breadcrumbs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { useSidebar } from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { formatRelativeDate } from '@/features/notification/helpers';
import { EtudiantCreeNotification } from '@/features/notification/types/notification.types';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import { notifications as notificationsRoute } from '@/routes';
import { anneeActive as anneeActiveRoute } from '@/routes/edit';
import {
    Annee,
    Auth,
    type BreadcrumbItem as BreadcrumbItemType,
} from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    CalendarDays,
    ChevronDown,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react';

// En-tête blanc (64px) : repli du menu, fil d'Ariane, année de travail, notifications, compte
export function AppSidebarHeader({
    breadcrumbs = [],
    notifications,
}: {
    breadcrumbs?: BreadcrumbItemType[];
    notifications: EtudiantCreeNotification[];
}) {
    const {
        anneeActive,
        auth: { user },
    } = usePage<{ anneeActive: Annee | null; auth: Auth }>().props;
    const { state, isMobile, toggleSidebar } = useSidebar();
    const getInitials = useInitials();

    const nonLues = notifications.filter((n) => !n.read_at).length;
    const menuReplie = isMobile || state === 'collapsed';

    return (
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-4 md:px-8">
            <div className="flex min-w-0 items-center gap-4">
                <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label={
                        menuReplie
                            ? 'Déplier le menu latéral'
                            : 'Replier le menu latéral'
                    }
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                    {menuReplie ? (
                        <PanelLeftOpen className="size-[18px]" aria-hidden />
                    ) : (
                        <PanelLeftClose className="size-[18px]" aria-hidden />
                    )}
                </button>
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex shrink-0 items-center gap-3 md:gap-4">
                {/* Année de travail : la page Configurations permet d'en changer */}
                <Link
                    href={anneeActiveRoute()}
                    prefetch
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-foreground transition-colors duration-150 ease-out hover:border-sidebar focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                    <CalendarDays
                        className="size-4 text-sidebar dark:text-sidebar-foreground"
                        aria-hidden
                    />
                    <span>
                        <span className="hidden sm:inline">
                            Année de travail :{' '}
                        </span>
                        <span className="tabular-nums">
                            {anneeActive?.libelle ?? 'Aucune'}
                        </span>
                    </span>
                    <ChevronDown
                        className="size-4 text-muted-foreground"
                        aria-hidden
                    />
                </Link>

                {/* Notifications récentes */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative rounded-full text-muted-foreground hover:text-foreground"
                            aria-label={
                                nonLues > 0
                                    ? `Notifications (${nonLues} non lue${nonLues > 1 ? 's' : ''})`
                                    : 'Notifications'
                            }
                        >
                            <Bell className="size-5" aria-hidden />
                            {nonLues > 0 && (
                                <span
                                    aria-hidden
                                    className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[11px] leading-none font-semibold text-primary-foreground tabular-nums"
                                >
                                    {nonLues > 9 ? '9+' : nonLues}
                                </span>
                            )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-0" align="end">
                        <div className="border-b px-4 py-3 text-sm font-semibold">
                            Notifications
                        </div>
                        <div className="max-h-80 divide-y overflow-y-auto">
                            {notifications.length > 0 ? (
                                notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={cn(
                                            'p-4 text-sm transition-colors duration-150 ease-out hover:bg-muted/60',
                                            !notification.read_at &&
                                                'bg-primary/5',
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-2 font-medium">
                                            <span>
                                                {notification.data.titre}
                                            </span>
                                            <span className="shrink-0 text-xs text-muted-foreground">
                                                {formatRelativeDate(
                                                    notification.created_at,
                                                )}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {notification.data.message}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <div className="p-4 text-center text-sm text-muted-foreground">
                                    Aucune nouvelle notification
                                </div>
                            )}
                        </div>
                        <div className="border-t p-2">
                            <Link
                                href={notificationsRoute()}
                                className="block rounded-md px-2 py-1.5 text-center text-sm font-medium text-primary transition-colors duration-150 ease-out hover:bg-accent"
                            >
                                Voir toutes les notifications
                            </Link>
                        </div>
                    </PopoverContent>
                </Popover>

                {/* Compte utilisateur */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            aria-label="Menu du compte"
                            className="rounded-full focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                            <Avatar className="size-9 rounded-full">
                                <AvatarImage
                                    src={user.avatar}
                                    alt={user.name}
                                />
                                <AvatarFallback className="bg-sidebar text-xs font-semibold text-white">
                                    {getInitials(user.name)}
                                </AvatarFallback>
                            </Avatar>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="min-w-56" align="end">
                        <UserMenuContent user={user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
