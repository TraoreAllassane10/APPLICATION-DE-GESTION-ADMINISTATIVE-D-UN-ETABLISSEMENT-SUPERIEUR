import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import dayjs from 'dayjs';
import { PeriodeDashboard } from '../types/dashboard.types';

const formatDate = (date: string) => dayjs(date).format('DD/MM/YYYY');

const statutPeriode = (periode: PeriodeDashboard) => {
    if (periode.statut === 'en_cours') {
        const jours = periode.joursRestants ?? 0;
        return jours === 0
            ? 'En cours · se termine aujourd’hui'
            : `En cours · fin dans ${jours} jour${jours > 1 ? 's' : ''}`;
    }
    return periode.statut === 'terminee' ? 'Terminée' : 'À venir';
};

/** « Semestre 1 · du 01/10/2026 au 28/02/2027 » suivi du statut de la période */
export const DescriptionPeriode = ({
    periode,
}: {
    periode: PeriodeDashboard;
}) => (
    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
            {periode.libelle} · du {formatDate(periode.date_debut)} au{' '}
            {formatDate(periode.date_fin)}
        </span>
        <Badge
            variant={periode.statut === 'en_cours' ? 'default' : 'secondary'}
        >
            {statutPeriode(periode)}
        </Badge>
    </p>
);

interface SelecteurPeriodeProps {
    periodes: { id: number; libelle: string }[];
    periodeId: number | null;
    onChange: (id: number) => void;
}

/** Boutons de choix du semestre (masqués s'il n'y a qu'une période) */
export const SelecteurPeriode = ({
    periodes,
    periodeId,
    onChange,
}: SelecteurPeriodeProps) => {
    if (periodes.length < 2) {
        return null;
    }

    return (
        <div
            role="group"
            aria-label="Choix de la période"
            className="inline-flex gap-1 rounded-lg border bg-muted/40 p-1"
        >
            {periodes.map((p) => {
                const active = p.id === periodeId;
                return (
                    <Button
                        key={p.id}
                        type="button"
                        size="sm"
                        variant={active ? 'default' : 'ghost'}
                        aria-pressed={active}
                        onClick={() => !active && onChange(p.id)}
                    >
                        {p.libelle}
                    </Button>
                );
            })}
        </div>
    );
};
