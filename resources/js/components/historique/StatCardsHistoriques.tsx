import { Card } from '@/components/ui/card';
import { Activite } from '@/types';
import { History, PenLine, PlusCircle, Trash2 } from 'lucide-react';

export default function StatCardsHistoriques({
    activites,
}: {
    activites: Activite[];
}) {
    const compter = (action: string) =>
        activites.filter((a) => a.action === action).length;

    const cartes = [
        {
            label: 'Total activités',
            value: activites.length,
            icon: History,
            iconClass:
                'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300',
            valueClass: 'text-foreground',
        },
        {
            label: 'Créations',
            value: compter('Création'),
            icon: PlusCircle,
            iconClass:
                'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
            valueClass: 'text-emerald-800 dark:text-emerald-300',
        },
        {
            label: 'Modifications',
            value: compter('Modification'),
            icon: PenLine,
            iconClass:
                'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
            valueClass: 'text-amber-800 dark:text-amber-300',
        },
        {
            label: 'Suppressions',
            value: compter('Suppression'),
            icon: Trash2,
            iconClass: 'bg-destructive/10 text-destructive',
            valueClass: 'text-destructive',
        },
    ];

    return (
        <section
            aria-label="Résumé des activités"
            className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
            {cartes.map(
                ({ label, value, icon: Icon, iconClass, valueClass }) => (
                    <Card
                        key={label}
                        className="flex h-full flex-row items-center gap-4 rounded-lg p-6 shadow-sm"
                    >
                        <div
                            className={`flex size-10 shrink-0 items-center justify-center rounded-md ${iconClass}`}
                        >
                            <Icon className="size-5" aria-hidden="true" />
                        </div>
                        <div className="flex min-w-0 flex-col">
                            <span
                                className={`text-2xl font-bold tabular-nums ${valueClass}`}
                            >
                                {value}
                            </span>
                            <span className="text-sm text-muted-foreground">
                                {label}
                            </span>
                        </div>
                    </Card>
                ),
            )}
        </section>
    );
}
