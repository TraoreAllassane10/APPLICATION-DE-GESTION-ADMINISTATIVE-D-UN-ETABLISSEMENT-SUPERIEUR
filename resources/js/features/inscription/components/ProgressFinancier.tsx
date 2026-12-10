import { cn } from '@/lib/utils';
import { fmt } from '@/utils/util';

/**
 * Jauge de situation financière d'une inscription :
 * montant versé, pourcentage coloré, barre et reste à payer.
 */
export default function ProgressFinanciere({
    paye,
    total,
}: {
    paye: number;
    total: number;
}) {
    const pct = total > 0 ? Math.min(100, Math.round((paye / total) * 100)) : 0;
    const reste = Math.max(0, total - paye);

    const couleur =
        pct >= 100
            ? {
                  texte: 'text-emerald-700 dark:text-emerald-400',
                  barre: 'bg-emerald-600',
              }
            : pct >= 50
              ? {
                    texte: 'text-amber-700 dark:text-amber-400',
                    barre: 'bg-amber-500',
                }
              : {
                    texte: 'text-red-600 dark:text-red-400',
                    barre: 'bg-red-600',
                };

    return (
        <div className="flex w-48 flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-xs font-medium tabular-nums">
                <span className="text-foreground">{fmt(paye)}</span>
                <span className={couleur.texte}>{pct} %</span>
            </div>
            <div
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Payé à ${pct} %`}
                className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
                <div
                    className={cn('h-full rounded-full', couleur.barre)}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
                Reste : {fmt(reste)}
            </span>
        </div>
    );
}
