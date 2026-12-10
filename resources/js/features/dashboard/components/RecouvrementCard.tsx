import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { fmt } from '@/utils/util';
import { StatFinanciere } from '../types/dashboard.types';

interface RecouvrementCardProps {
    anneeActive: string;
    taux: number;
    stats_financiere: StatFinanciere;
}

const RAYON = 50;
const CIRCONFERENCE = 2 * Math.PI * RAYON;

const RecouvrementCard = ({
    anneeActive,
    stats_financiere,
    taux,
}: RecouvrementCardProps) => {
    const tauxBorne = Math.min(Math.max(taux, 0), 100);
    const solde = stats_financiere.totalAttendu > 0 && tauxBorne >= 100;

    const details = [
        {
            label: 'Total attendu',
            value: fmt(stats_financiere.totalAttendu),
            color: 'text-foreground',
        },
        {
            label: 'Montant payé',
            value: fmt(stats_financiere.totalPaye),
            color: 'text-emerald-800 dark:text-emerald-400',
        },
        {
            label: 'Reste à payer',
            value: fmt(stats_financiere.resteAPayer),
            color: 'text-destructive',
        },
    ];

    return (
        <Card className="h-full justify-between gap-6 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">
                        Recouvrement global
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Scolarités et frais annexes {anneeActive}
                    </p>
                </div>
                {solde ? (
                    <Badge className="rounded-full border-transparent bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                        Soldé
                    </Badge>
                ) : (
                    <Badge className="rounded-full border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                        En cours
                    </Badge>
                )}
            </div>

            {/* Jauge circulaire */}
            <div className="flex items-center justify-center py-3">
                <div
                    className="relative flex size-44 items-center justify-center"
                    role="img"
                    aria-label={`${tauxBorne} % des montants attendus recouvrés`}
                >
                    <svg
                        viewBox="0 0 120 120"
                        className="size-full -rotate-90"
                        aria-hidden="true"
                    >
                        <circle
                            cx="60"
                            cy="60"
                            r={RAYON}
                            fill="none"
                            className="stroke-border"
                            strokeWidth="12"
                        />
                        <circle
                            cx="60"
                            cy="60"
                            r={RAYON}
                            fill="none"
                            className="stroke-primary transition-all duration-1000 ease-out"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={CIRCONFERENCE}
                            strokeDashoffset={
                                CIRCONFERENCE * (1 - tauxBorne / 100)
                            }
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-chart-3 tabular-nums dark:text-foreground">
                            {tauxBorne} %
                        </span>
                        <span className="text-sm font-medium text-muted-foreground">
                            recouvré
                        </span>
                    </div>
                </div>
            </div>

            {/* Détails financiers */}
            <div className="grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3">
                {details.map(({ label, value, color }) => (
                    <div key={label} className="flex flex-col gap-1">
                        <span className="text-sm font-medium text-muted-foreground">
                            {label}
                        </span>
                        <span
                            className={`text-base font-semibold tabular-nums ${color}`}
                        >
                            {value}
                        </span>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default RecouvrementCard;
