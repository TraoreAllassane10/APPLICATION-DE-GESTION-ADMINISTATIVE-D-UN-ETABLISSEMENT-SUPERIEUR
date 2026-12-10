import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
    ArrowRightLeft,
    BadgeCheck,
    LucideIcon,
    UserRound,
    Users,
} from 'lucide-react';
import { StatsEtudiant } from '../types/etudiant.types';

const nombre = new Intl.NumberFormat('fr-FR');

interface CarteProps {
    label: string;
    value: number;
    icon: LucideIcon;
    couleur: string;
}

const Carte = ({ label, value, icon: Icon, couleur }: CarteProps) => (
    <Card className="flex-row items-center justify-between gap-4 p-5 shadow-sm">
        <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p
                className={cn(
                    'mt-1 text-2xl font-bold tabular-nums sm:text-3xl',
                    couleur,
                )}
            >
                {nombre.format(value)}
            </p>
        </div>
        <Icon className={cn('size-6 shrink-0', couleur)} aria-hidden="true" />
    </Card>
);

const EtudiantStats = ({ stats }: { stats: StatsEtudiant }) => {
    return (
        <section
            aria-label="Répartition des étudiants"
            className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
            <Carte
                label="Alumnis"
                value={stats.total}
                icon={Users}
                couleur="text-chart-3 dark:text-foreground"
            />
            <Carte
                label="Affectés"
                value={stats.affecte}
                icon={BadgeCheck}
                couleur="text-chart-4"
            />
            <Carte
                label="Non affectés"
                value={stats.naff}
                icon={UserRound}
                couleur="text-amber-800 dark:text-amber-400"
            />
            <Carte
                label="Transferts"
                value={stats.transfert}
                icon={ArrowRightLeft}
                couleur="text-primary"
            />
        </section>
    );
};

export default EtudiantStats;
