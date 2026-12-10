import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import NotificationCarte from '@/features/notification/components/NotificationCarte';
import { groupByDay } from '@/features/notification/helpers';
import useNotification from '@/features/notification/hooks/useNotification';
import { EtudiantCreeNotification } from '@/features/notification/types/notification.types';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { dashboard, notifications as notificationsRoute } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { BellOff, CheckCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Tableau de bord', href: dashboard().url },
    { title: 'Centre de notifications', href: notificationsRoute().url },
];

type Onglet = 'toutes' | 'non_lues';

interface NotificationProps {
    total_notification: number;
    total_notification_non_lue: number;
    notifications: EtudiantCreeNotification[];
    [key: string]: unknown;
}

export default function Notifications() {
    const { notifications, total_notification, total_notification_non_lue } =
        usePage<NotificationProps>().props;

    const [onglet, setOnglet] = useState<Onglet>('toutes');
    const [confirmVider, setConfirmVider] = useState(false);

    const {
        marquerCommeLue,
        marquerToutCommeLue,
        deleteNotification,
        clearNotification,
        loading,
        enCours,
    } = useNotification();

    const visibles =
        onglet === 'non_lues'
            ? notifications.filter((n) => !n.read_at)
            : notifications;
    const groupes = groupByDay(visibles);

    const onglets: { id: Onglet; label: string; total: number }[] = [
        { id: 'toutes', label: 'Toutes', total: total_notification },
        {
            id: 'non_lues',
            label: 'Non lues',
            total: total_notification_non_lue,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Centre de notifications" />

            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                {/* En-tête */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            Notifications
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                            {total_notification_non_lue > 0
                                ? `${total_notification_non_lue} notification${total_notification_non_lue > 1 ? 's' : ''} non lue${total_notification_non_lue > 1 ? 's' : ''}`
                                : 'Tout est à jour'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {total_notification_non_lue > 0 && (
                            <Button
                                variant="outline"
                                onClick={marquerToutCommeLue}
                                disabled={loading}
                            >
                                <CheckCheck
                                    className="text-muted-foreground"
                                    aria-hidden="true"
                                />
                                Tout marquer comme lu
                            </Button>
                        )}
                        {notifications.length > 0 && (
                            <Button
                                variant="outline"
                                onClick={() => setConfirmVider(true)}
                                disabled={loading}
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                                <Trash2 aria-hidden="true" />
                                Vider
                            </Button>
                        )}
                    </div>
                </div>

                {/* Filtre Toutes / Non lues */}
                <div
                    role="tablist"
                    aria-label="Filtrer les notifications"
                    className="inline-flex items-center gap-1 self-start rounded-md border bg-muted p-1"
                >
                    {onglets.map(({ id, label, total }) => {
                        const actif = onglet === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                role="tab"
                                aria-selected={actif}
                                onClick={() => setOnglet(id)}
                                className={cn(
                                    'inline-flex items-center gap-2 rounded px-3 py-1 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    actif
                                        ? 'bg-card text-foreground shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                {label}
                                <span
                                    className={cn(
                                        'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                                        id === 'non_lues'
                                            ? 'bg-primary/10 text-primary'
                                            : 'bg-muted text-muted-foreground',
                                    )}
                                >
                                    {total}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Flux chronologique */}
                {visibles.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-xl border bg-card px-6 py-16 text-center shadow-sm">
                        <BellOff
                            className="size-10 text-muted-foreground/40"
                            aria-hidden="true"
                        />
                        <p className="text-sm font-medium">
                            {onglet === 'non_lues'
                                ? 'Aucune notification non lue'
                                : 'Aucune notification pour le moment'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Les nouvelles notifications apparaîtront ici.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        {groupes.map(([label, items]) => (
                            <section
                                key={label}
                                aria-label={`Notifications : ${label}`}
                                className="flex flex-col gap-3"
                            >
                                <div className="flex items-center gap-3">
                                    <h2 className="shrink-0 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                        {label}
                                    </h2>
                                    <div
                                        className="h-px flex-1 bg-border"
                                        aria-hidden="true"
                                    />
                                </div>

                                <div className="flex flex-col gap-2">
                                    {items.map((notification) => (
                                        <NotificationCarte
                                            key={notification.id}
                                            notification={notification}
                                            enCours={
                                                enCours === notification.id
                                            }
                                            desactive={loading}
                                            onMarquerCommeLue={marquerCommeLue}
                                            onSupprimer={deleteNotification}
                                        />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>

            {/* Confirmation avant de tout vider */}
            <AlertDialog open={confirmVider} onOpenChange={setConfirmVider}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Vider toutes les notifications ?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action supprimera définitivement toutes vos
                            notifications. Elle est irréversible.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={clearNotification}
                            className="bg-destructive text-white hover:bg-destructive/90"
                        >
                            Vider
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
