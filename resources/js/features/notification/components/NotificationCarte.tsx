import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { Check, Trash2 } from 'lucide-react';
import { formatRelativeDate, getTypeConfig } from '../helpers';
import { EtudiantCreeNotification } from '../types/notification.types';

interface NotificationCarteProps {
    notification: EtudiantCreeNotification;
    enCours: boolean;
    desactive: boolean;
    onMarquerCommeLue: (id: string) => void;
    onSupprimer: (id: string) => void;
}

export default function NotificationCarte({
    notification,
    enCours,
    desactive,
    onMarquerCommeLue,
    onSupprimer,
}: NotificationCarteProps) {
    const nonLue = !notification.read_at;
    const { icon: Icon, className: couleurIcone } = getTypeConfig(
        notification.type,
    );

    return (
        <article
            className={cn(
                'group flex items-start justify-between gap-4 rounded-xl border bg-card p-4 transition-colors',
                nonLue
                    ? 'border-input shadow-sm hover:border-chart-3 dark:hover:border-foreground/40'
                    : 'hover:border-input',
            )}
        >
            <div className="flex min-w-0 items-start gap-4">
                <div
                    className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-md',
                        couleurIcone,
                    )}
                >
                    <Icon className="size-5" aria-hidden="true" />
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                        {nonLue && (
                            <span
                                className="size-2 shrink-0 rounded-full bg-primary"
                                aria-hidden="true"
                            />
                        )}
                        <h3 className="text-[15px] font-semibold text-foreground">
                            {nonLue && (
                                <span className="sr-only">Non lue : </span>
                            )}
                            {notification.data.titre}
                        </h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {notification.data.message}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                        <time
                            dateTime={notification.created_at}
                            className="text-[13px] text-muted-foreground"
                        >
                            {formatRelativeDate(notification.created_at)}
                        </time>
                        {notification.data.lien && (
                            <Link
                                href={notification.data.lien}
                                className={cn(
                                    'text-xs font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    nonLue
                                        ? 'text-primary'
                                        : 'text-foreground hover:text-primary',
                                )}
                            >
                                Voir →
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                {enCours ? (
                    <span className="flex size-8 items-center justify-center">
                        <Spinner />
                        <span className="sr-only">Traitement en cours</span>
                    </span>
                ) : (
                    <>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive focus-visible:opacity-100"
                            aria-label={`Supprimer la notification « ${notification.data.titre} »`}
                            title="Supprimer"
                            disabled={desactive}
                            onClick={() => onSupprimer(notification.id)}
                        >
                            <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                        {nonLue && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8 text-muted-foreground hover:text-foreground"
                                aria-label="Marquer comme lue"
                                title="Marquer comme lue"
                                disabled={desactive}
                                onClick={() =>
                                    onMarquerCommeLue(notification.id)
                                }
                            >
                                <Check className="size-4" aria-hidden="true" />
                            </Button>
                        )}
                    </>
                )}
            </div>
        </article>
    );
}
