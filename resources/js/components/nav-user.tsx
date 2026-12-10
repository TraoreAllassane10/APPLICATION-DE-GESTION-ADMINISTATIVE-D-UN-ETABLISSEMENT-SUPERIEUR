import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, SlidersHorizontal } from 'lucide-react';

// Carte utilisateur en bas du menu latéral (avatar, nom, rôle, raccourcis)
export function NavUser() {
    const { auth } = usePage<SharedData>().props;
    const getInitials = useInitials();
    const cleanup = useMobileNavigation();
    const role = auth.user.roles?.[0]?.name;

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <div className="flex flex-col gap-2 rounded-md bg-sidebar-accent p-3 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
            <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
                <Avatar className="size-9 shrink-0 rounded-full">
                    <AvatarImage src={auth.user.avatar} alt={auth.user.name} />
                    <AvatarFallback className="bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
                        {getInitials(auth.user.name)}
                    </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
                    <span className="truncate text-sm font-medium text-white">
                        {auth.user.name}
                    </span>
                    {role && (
                        <span className="truncate text-xs font-medium text-sidebar-foreground">
                            {role}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between border-t border-sidebar pt-2 text-sidebar-foreground group-data-[collapsible=icon]:hidden">
                <Link
                    href={edit()}
                    prefetch
                    onClick={cleanup}
                    className="inline-flex items-center gap-1 rounded-sm text-xs font-medium transition-colors duration-150 ease-out hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
                >
                    <SlidersHorizontal className="size-3.5" aria-hidden />
                    Paramètres
                </Link>
                <Link
                    href={logout()}
                    as="button"
                    onClick={handleLogout}
                    data-test="logout-button"
                    className="inline-flex items-center gap-1 rounded-sm text-xs font-medium transition-colors duration-150 ease-out hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
                >
                    <LogOut className="size-3.5" aria-hidden />
                    Déconnexion
                </Link>
            </div>
        </div>
    );
}
