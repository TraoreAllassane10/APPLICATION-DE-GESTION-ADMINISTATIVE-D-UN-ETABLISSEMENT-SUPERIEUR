import { cn } from '@/lib/utils';
import { StatutEtudiant } from '../types/etudiant.types';

// Couleurs alignées sur la charte (conteneurs info, accent, succès, primaire)
export const statutConfig: Record<StatutEtudiant, { className: string }> = {
    Affecté: {
        className:
            'bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
    },
    Naff: {
        className:
            'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300',
    },
    Réaffecté: {
        className:
            'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    },
    Transfert: {
        className: 'bg-primary/10 text-primary dark:text-red-300',
    },
    AP: {
        className: 'bg-muted text-muted-foreground',
    },
};

function StatutBadge({ statut }: { statut: StatutEtudiant }) {
    const config = statutConfig[statut] ?? statutConfig.AP;

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                config.className,
            )}
        >
            {statut}
        </span>
    );
}

export default StatutBadge;
