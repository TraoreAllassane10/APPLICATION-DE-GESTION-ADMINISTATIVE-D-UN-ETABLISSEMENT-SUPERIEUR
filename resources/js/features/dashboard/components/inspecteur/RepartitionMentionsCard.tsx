import { Card } from '@/components/ui/card';
import { Award } from 'lucide-react';
import { RepartitionMention } from '../../types/dashboard.types';

interface RepartitionMentionsCardProps {
    mentions: RepartitionMention[];
}

// Couleur de chaque mention, de la meilleure à la plus faible
const COULEURS_MENTIONS: Record<string, string> = {
    'Très Bien': 'bg-emerald-600',
    Bien: 'bg-emerald-500',
    'Assez Bien': 'bg-chart-4',
    Passable: 'bg-chart-3 dark:bg-chart-4',
    Insuffisant: 'bg-amber-500',
    Médiocre: 'bg-chart-1',
    'Non évalué': 'bg-muted-foreground/40',
};

const RepartitionMentionsCard = ({
    mentions,
}: RepartitionMentionsCardProps) => {
    const total = mentions.reduce((s, m) => s + m.total, 0);
    const max = Math.max(...mentions.map((m) => m.total), 1);

    return (
        <Card className="h-full gap-4 p-6 shadow-sm">
            <div>
                <h3 className="text-lg font-semibold text-foreground">
                    Répartition des mentions
                </h3>
                <p className="text-sm text-muted-foreground">
                    {total > 0
                        ? `Sur ${total} bulletin${total > 1 ? 's' : ''} généré${total > 1 ? 's' : ''}`
                        : 'Bulletins de la période'}
                </p>
            </div>

            {total === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center text-muted-foreground">
                    <Award className="size-10 opacity-20" aria-hidden="true" />
                    <p className="text-sm">
                        Aucun bulletin généré pour cette période.
                    </p>
                </div>
            ) : (
                <ul className="flex flex-col gap-3">
                    {mentions.map(({ mention, total: nombre }) => (
                        <li
                            key={mention}
                            className="grid grid-cols-[6.5rem_1fr_4.5rem] items-center gap-3"
                        >
                            <span className="truncate text-sm text-foreground">
                                {mention}
                            </span>
                            <div
                                className="h-2.5 overflow-hidden rounded-full bg-muted"
                                aria-hidden="true"
                            >
                                <div
                                    className={`h-full rounded-full ${COULEURS_MENTIONS[mention] ?? 'bg-chart-2'}`}
                                    style={{
                                        width: `${(nombre / max) * 100}%`,
                                    }}
                                />
                            </div>
                            <span className="text-right text-sm tabular-nums">
                                {nombre}{' '}
                                <span className="text-muted-foreground">
                                    ({Math.round((nombre / total) * 100)} %)
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
};

export default RepartitionMentionsCard;
