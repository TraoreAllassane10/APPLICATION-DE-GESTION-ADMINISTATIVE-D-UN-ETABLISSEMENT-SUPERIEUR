import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import useNotification, {
    EVENEMENT_NOTIFICATIONS_MAJ,
} from '@/features/notification/hooks/useNotification';
import { EtudiantCreeNotificationData } from '@/features/notification/types/notification.types';
import { Auth, type BreadcrumbItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEchoModel } from '@laravel/echo-react';
import { User2, X } from 'lucide-react';
import { useEffect, type PropsWithChildren } from 'react';
import toast from 'react-hot-toast';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    const {
        auth: { user },
    } = usePage<{ auth: Auth }>().props;

    const { channel } = useEchoModel(`App.Models.User`, user.id);

    const { derniereNotifications, getDernieresNotifications } =
        useNotification();

    const notificationsNonLues = derniereNotifications.filter(
        (notification) => !notification.read_at,
    ).length;

    useEffect(() => {
        const currentChannel = channel();
        if (!currentChannel) return;

        currentChannel.notification(
            (notification: EtudiantCreeNotificationData) => {
                toast.custom(
                    (t) => (
                        <div
                            className={`${
                                t.visible
                                    ? 'animate-in slide-in-from-top-5 fade-in'
                                    : 'animate-out slide-out-to-top-5 fade-out'
                            } pointer-events-auto w-full max-w-md rounded-lg border border-border bg-card px-4 py-3 shadow-md`}
                            role="status"
                            aria-live="polite"
                        >
                            <div className="flex items-start gap-3">
                                {/* Icône enveloppée dans une pastille de couleur */}
                                <div className="mt-0.5 shrink-0 rounded-md bg-primary/10 p-2 text-primary">
                                    <User2 className="size-5" aria-hidden />
                                </div>

                                {/* Contenu textuel */}
                                <div className="min-w-0 flex-1 pr-2">
                                    <h4 className="text-sm font-semibold tracking-tight text-foreground">
                                        {notification.titre}
                                    </h4>
                                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                        {notification.message}
                                    </p>
                                </div>

                                {/* Bouton pour fermer le toast manuellement */}
                                <button
                                    type="button"
                                    onClick={() => toast.dismiss(t.id)}
                                    aria-label="Fermer la notification"
                                    className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors duration-150 ease-out hover:bg-accent hover:text-foreground"
                                >
                                    <X className="size-4" aria-hidden />
                                </button>
                            </div>
                        </div>
                    ),
                    { duration: 5000 },
                );

                // Met à jour la cloche et le compteur du menu
                getDernieresNotifications();
            },
        );

        return () => {
            currentChannel.stopListening(
                '.Illuminate\\Notifications\\Events\\BroadcastNotificationCreated',
            );
        };
    }, [channel]);

    useEffect(() => {
        async function loadNotifications() {
            await getDernieresNotifications();
        }

        loadNotifications();
    }, [channel]);

    // Lecture ou suppression depuis le centre de notifications : on rafraîchit la cloche et le badge
    useEffect(() => {
        const recharger = () => getDernieresNotifications();
        window.addEventListener(EVENEMENT_NOTIFICATIONS_MAJ, recharger);
        return () =>
            window.removeEventListener(EVENEMENT_NOTIFICATIONS_MAJ, recharger);
    }, [getDernieresNotifications]);

    return (
        <AppShell variant="sidebar">
            <AppSidebar notificationsNonLues={notificationsNonLues} />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-hidden">
                <AppSidebarHeader
                    breadcrumbs={breadcrumbs}
                    notifications={derniereNotifications}
                />
                {/* Zone de contenu : fond surface, largeur maximale 1440px */}
                <div className="mx-auto w-full max-w-[1440px] flex-1">
                    {children}
                </div>
            </AppContent>
        </AppShell>
    );
}
