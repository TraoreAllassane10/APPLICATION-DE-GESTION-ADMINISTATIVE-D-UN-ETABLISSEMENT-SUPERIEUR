import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { fmt } from '@/utils/util';
import { Banknote, LucideIcon, PiggyBank, Wallet } from 'lucide-react';

interface StatProps {
    total_recette_inscriptions: number;
    total_encaisse: number;
    total_reste: number;
}

interface CarteProps {
    label: string;
    value: number;
    icon: LucideIcon;
    /** Classes du carré d'icône (fond + couleur) */
    iconClassName: string;
    /** Couleur du montant */
    valeurClassName: string;
}

const Carte = ({
    label,
    value,
    icon: Icon,
    iconClassName,
    valeurClassName,
}: CarteProps) => (
    <Card className="h-full flex-row items-center gap-4 p-6 shadow-sm">
        <div
            className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-lg',
                iconClassName,
            )}
            aria-hidden="true"
        >
            <Icon className="size-5" />
        </div>
        <div className="flex min-w-0 flex-col">
            <p
                className={cn(
                    'text-2xl font-bold tracking-tight tabular-nums',
                    valeurClassName,
                )}
            >
                {fmt(value)}
            </p>
            <p className="text-sm text-muted-foreground">{label}</p>
        </div>
    </Card>
);

export default function StatsCardsPaiements({
    total_recette_inscriptions,
    total_encaisse,
    total_reste,
}: StatProps) {
    return (
        <section
            aria-label="Synthèse financière"
            className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3"
        >
            <Carte
                label="Montant total des inscriptions"
                value={total_recette_inscriptions}
                icon={Banknote}
                iconClassName="bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                valeurClassName="text-foreground"
            />
            <Carte
                label="Montant total versé"
                value={total_encaisse}
                icon={Wallet}
                iconClassName="bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                valeurClassName="text-emerald-800 dark:text-emerald-300"
            />
            <Carte
                label="Montant total dû"
                value={total_reste}
                icon={PiggyBank}
                iconClassName="bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300"
                valeurClassName="text-red-600 dark:text-red-300"
            />
        </section>
    );
}
