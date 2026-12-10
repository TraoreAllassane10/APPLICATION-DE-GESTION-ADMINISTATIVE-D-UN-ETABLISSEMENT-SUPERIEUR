import { Card } from '@/components/ui/card';
import { index as inscriptionsIndex } from '@/routes/inscriptions';
import { Link } from '@inertiajs/react';
import { RepartitionNiveau } from '../types/dashboard.types';

interface RepartitionNiveauCardProps {
    repartitionNiveaux: RepartitionNiveau[];
    /** Affiche le lien « Détails » (réservé aux rôles qui accèdent aux inscriptions) */
    afficherDetails?: boolean;
}

// Couleurs de la charte (marine, rouge, orange, bleu, vert), en rotation
const COULEURS_BARRES = [
    'bg-chart-3 dark:bg-chart-4',
    'bg-chart-1',
    'bg-chart-2',
    'bg-chart-4',
    'bg-chart-5',
];

const RepartitionNiveauCard = ({
    repartitionNiveaux,
    afficherDetails = false,
}: RepartitionNiveauCardProps) => {
    const total = repartitionNiveaux.reduce((s, r) => s + r.inscrits, 0);
    const max = Math.max(...repartitionNiveaux.map((r) => r.inscrits), 1);

    return (
        <Card className="h-full gap-4 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">
                        Inscriptions par niveau
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Répartition des{' '}
                        {new Intl.NumberFormat('fr-FR').format(total)} étudiant
                        {total > 1 ? 's' : ''} inscrit{total > 1 ? 's' : ''}
                    </p>
                </div>
                {afficherDetails && (
                    <Link
                        href={inscriptionsIndex()}
                        className="text-sm font-medium text-primary hover:underline"
                    >
                        Détails
                    </Link>
                )}
            </div>

            {repartitionNiveaux.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    Aucun niveau enregistré.
                </p>
            ) : (
                <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto pr-1">
                    {repartitionNiveaux.map(({ niveau, inscrits }, index) => (
                        <li
                            key={niveau}
                            className="grid grid-cols-[minmax(4rem,8rem)_1fr_3rem] items-center gap-3"
                        >
                            <span
                                className="truncate text-sm font-medium text-foreground"
                                title={niveau}
                            >
                                {niveau}
                            </span>
                            <div
                                className="h-2.5 overflow-hidden rounded-full bg-muted"
                                role="progressbar"
                                aria-label={`Inscrits en ${niveau}`}
                                aria-valuemin={0}
                                aria-valuemax={max}
                                aria-valuenow={inscrits}
                            >
                                <div
                                    className={`h-full rounded-full transition-all duration-700 ease-out ${COULEURS_BARRES[index % COULEURS_BARRES.length]}`}
                                    style={{
                                        width: `${Math.round((inscrits / max) * 100)}%`,
                                    }}
                                />
                            </div>
                            <span className="text-right text-sm font-medium text-foreground tabular-nums">
                                {inscrits}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
};

export default RepartitionNiveauCard;
