import { Card } from '@/components/ui/card';
import Avatar from '@/features/etudiant/components/Avatar';
import { Inscription } from '@/features/inscription/types/inscription.types';
import { index as inscriptionsIndex } from '@/routes/inscriptions';
import { formatDate } from '@/utils/date';
import { Link } from '@inertiajs/react';

interface DernieresInscriptionCardProps {
    dernieres_inscriptions: Inscription[];
}

const DernieresInscriptionCard = ({
    dernieres_inscriptions,
}: DernieresInscriptionCardProps) => {
    return (
        <Card className="h-full gap-4 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-foreground">
                    Dernières inscriptions
                </h2>
                <Link
                    href={inscriptionsIndex()}
                    className="text-sm font-medium text-primary hover:underline"
                >
                    Tout voir
                </Link>
            </div>

            {dernieres_inscriptions.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    Aucune inscription enregistrée pour cette année.
                </p>
            ) : (
                <ul className="divide-y">
                    {dernieres_inscriptions.map((i) => (
                        <li
                            key={i.id}
                            className="flex items-center justify-between gap-3 py-3"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <Avatar
                                    photo={
                                        typeof i.etudiant?.photo === 'string'
                                            ? i.etudiant.photo
                                            : undefined
                                    }
                                    nom={i.etudiant?.nom ?? ''}
                                    prenom={i.etudiant?.prenom ?? ''}
                                    genre={i.etudiant?.genre ?? ''}
                                />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-foreground">
                                        {i.etudiant?.nom} {i.etudiant?.prenom}
                                    </p>
                                    <p className="truncate text-sm text-muted-foreground">
                                        {i.niveaux
                                            ?.map((n) => n.nom)
                                            .join(', ')}
                                    </p>
                                </div>
                            </div>
                            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                                {formatDate(new Date(i.created_at))}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
};

export default DernieresInscriptionCard;
