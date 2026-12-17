import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ComponentType } from 'react';

interface StatCardDashboardProps {
    label: string;
    /** Un nombre est formaté en fr-FR ; un texte (« 87 % », « En attente ») est affiché tel quel */
    value: number | string;
    sub?: string;
    icon: ComponentType<{ className?: string }>;
    /** Classes du carré d'icône (fond + couleur), ex. « bg-primary/10 text-primary » */
    iconClassName: string;
}

const formatNombre = (valeur: number | string) =>
    typeof valeur === 'number'
        ? new Intl.NumberFormat('fr-FR').format(valeur)
        : valeur;

const StatCardDashboard = ({
    label,
    value,
    sub,
    icon: Icon,
    iconClassName,
}: StatCardDashboardProps) => {
    return (
        <Card className="h-full justify-between gap-3 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">
                        {label}
                    </p>
                    <p className="mt-1 text-3xl font-bold tracking-tight text-chart-3 tabular-nums dark:text-foreground">
                        {formatNombre(value)}
                    </p>
                </div>
                <div
                    className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-lg',
                        iconClassName,
                    )}
                    aria-hidden="true"
                >
                    <Icon className="size-5" />
                </div>
            </div>
            {sub && (
                <p className="text-sm text-muted-foreground tabular-nums">
                    {sub}
                </p>
            )}
        </Card>
    );
};

export default StatCardDashboard;
