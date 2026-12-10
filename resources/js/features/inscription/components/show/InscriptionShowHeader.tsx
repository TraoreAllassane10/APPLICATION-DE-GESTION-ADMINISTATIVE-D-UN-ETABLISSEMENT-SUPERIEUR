import { Button } from '@/components/ui/button';
import StatutBadge from '@/features/etudiant/components/StatutBadge';
import { cn } from '@/lib/utils';
import { edit } from '@/routes/inscriptions';
import { recap } from '@/routes/paiements';
import { Link } from '@inertiajs/react';
import { FileText, Pencil } from 'lucide-react';
import { Inscription } from '../../types/inscription.types';

interface InscriptionShowHeaderProps {
    inscription: Inscription;
    voitFinances: boolean;
}

const InscriptionShowHeader = ({
    inscription,
    voitFinances,
}: InscriptionShowHeaderProps) => {
    const etudiant = inscription.etudiant;
    const nomComplet =
        `${etudiant?.nom ?? ''} ${etudiant?.prenom ?? ''}`.trim();
    const photo = typeof etudiant?.photo === 'string' ? etudiant.photo : null;

    // « Soldé » est calculé, jamais lu depuis inscriptions.status
    const solde =
        inscription.montant_total > 0 &&
        Number(inscription.total_paiements ?? 0) >= inscription.montant_total;

    return (
        <section className="flex flex-wrap items-center justify-between gap-6 rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex min-w-0 items-center gap-4">
                {photo ? (
                    <img
                        src={`/storage/${photo}`}
                        alt={`Photo de ${nomComplet}`}
                        className="size-16 shrink-0 rounded-full border object-cover"
                    />
                ) : (
                    <div
                        aria-hidden="true"
                        className={cn(
                            'flex size-16 shrink-0 items-center justify-center rounded-full text-xl font-bold',
                            etudiant?.genre === 'Féminin'
                                ? 'bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
                        )}
                    >
                        {etudiant?.nom?.[0]}
                        {etudiant?.prenom?.[0]}
                    </div>
                )}

                <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-bold tracking-tight text-chart-3 dark:text-foreground">
                            {nomComplet}
                        </h1>
                        {inscription.niveaux?.map((niveau) => (
                            <span
                                key={niveau.id}
                                className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground"
                            >
                                {niveau.nom}
                            </span>
                        ))}
                        {etudiant?.statut && (
                            <StatutBadge statut={etudiant.statut} />
                        )}
                        <span
                            className={cn(
                                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                                solde
                                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                                    : 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300',
                            )}
                        >
                            {solde ? 'Soldé' : 'En cours'}
                        </span>
                    </div>
                    <p className="text-sm text-muted-foreground tabular-nums">
                        Identifiant permanent :{' '}
                        {etudiant?.identifiant_permanent ?? etudiant?.ip}
                        {inscription.niveaux?.[0]?.filiere?.nom &&
                            ` · ${inscription.niveaux[0].filiere.nom}`}
                        {inscription.annee?.libelle &&
                            ` · Année académique ${inscription.annee.libelle}`}
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Button asChild variant="outline">
                    <Link href={edit(inscription.id).url}>
                        <Pencil aria-hidden="true" />
                        Modifier
                    </Link>
                </Button>
                {voitFinances && (
                    <Button asChild>
                        <a
                            href={recap(inscription.id).url}
                            target="_blank"
                            rel="noopener"
                        >
                            <FileText aria-hidden="true" />
                            Récapitulatif des paiements (PDF)
                        </a>
                    </Button>
                )}
            </div>
        </section>
    );
};

export default InscriptionShowHeader;
