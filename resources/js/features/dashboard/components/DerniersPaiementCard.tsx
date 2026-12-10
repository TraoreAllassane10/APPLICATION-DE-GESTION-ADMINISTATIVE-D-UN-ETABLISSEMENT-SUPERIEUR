import { Card } from '@/components/ui/card';
import Avatar from '@/features/etudiant/components/Avatar';
import { Paiement } from '@/features/paiement/types/paiement.types';
import { paiements } from '@/routes';
import { formatDate } from '@/utils/date';
import { fmt } from '@/utils/util';
import { Link } from '@inertiajs/react';

interface DerniersPaiementCardProps {
    derniers_paiements: Paiement[];
}

const DerniersPaiementCard = ({
    derniers_paiements,
}: DerniersPaiementCardProps) => {
    return (
        <Card className="h-full gap-4 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-foreground">
                    Derniers paiements
                </h2>
                <Link
                    href={paiements()}
                    className="text-sm font-medium text-primary hover:underline"
                >
                    Tout voir
                </Link>
            </div>

            {derniers_paiements.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    Aucun paiement enregistré pour cette année.
                </p>
            ) : (
                <ul className="divide-y">
                    {derniers_paiements.map((p) => {
                        const etudiant = p.inscription?.etudiant;
                        return (
                            <li
                                key={p.id}
                                className="flex items-center justify-between gap-3 py-3"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <Avatar
                                        photo={
                                            typeof etudiant?.photo === 'string'
                                                ? etudiant.photo
                                                : undefined
                                        }
                                        nom={etudiant?.nom ?? ''}
                                        prenom={etudiant?.prenom ?? ''}
                                        genre={etudiant?.genre ?? ''}
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-foreground">
                                            {etudiant?.nom} {etudiant?.prenom}
                                        </p>
                                        <p className="text-sm text-muted-foreground tabular-nums">
                                            {formatDate(
                                                new Date(p.date_paiement),
                                            )}
                                        </p>
                                    </div>
                                </div>
                                <span className="shrink-0 text-sm font-semibold text-emerald-800 tabular-nums dark:text-emerald-400">
                                    {fmt(p.montant)}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
};

export default DerniersPaiementCard;
