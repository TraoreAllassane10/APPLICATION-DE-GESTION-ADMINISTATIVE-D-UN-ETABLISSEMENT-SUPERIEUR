import PaginationLinks from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { show as inscriptionShow } from '@/routes/inscriptions';
import { recu } from '@/routes/paiements';
import { formatDate } from '@/utils/date';
import { fmt } from '@/utils/util';
import { Link } from '@inertiajs/react';
import { Download, Eye, History, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { couleurMethode } from '../helpers/methodePaiement';
import { paiementData } from '../types/paiement.types';
import PaiementDeleteDialog, {
    PaiementASupprimer,
} from './PaiementDeleteDialog';

interface PaiementTableProps {
    paiements: paiementData;
    hasFilters: boolean;
    onRest: () => void;
}

const PaiementTable = ({
    paiements,
    hasFilters,
    onRest,
}: PaiementTableProps) => {
    const [paiementASupprimer, setPaiementASupprimer] =
        useState<PaiementASupprimer | null>(null);

    if (paiements.data.length === 0) {
        return (
            <Card className="items-center gap-4 p-10 text-center shadow-sm">
                <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <History className="size-6" aria-hidden="true" />
                </div>
                <div className="flex max-w-md flex-col gap-1">
                    <h2 className="text-lg font-semibold">
                        {hasFilters
                            ? 'Aucun paiement sur cette période'
                            : 'Aucun paiement enregistré'}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {hasFilters
                            ? 'Réinitialisez le filtre pour afficher tous les paiements de l’année.'
                            : 'Les paiements encaissés depuis les inscriptions apparaîtront ici.'}
                    </p>
                </div>
                {hasFilters && (
                    <Button variant="outline" onClick={onRest}>
                        Effacer les filtres
                    </Button>
                )}
            </Card>
        );
    }

    return (
        <>
            <Card
                role="region"
                aria-label="Liste des paiements"
                className="gap-0 overflow-hidden py-0 shadow-sm"
            >
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/60 hover:bg-muted/60">
                            <TableHead className="px-5 py-3">
                                Référence
                            </TableHead>
                            <TableHead className="px-5 py-3 text-right">
                                Montant
                            </TableHead>
                            <TableHead className="px-5 py-3">
                                Étudiant
                            </TableHead>
                            <TableHead className="px-5 py-3">Date</TableHead>
                            <TableHead className="px-5 py-3">
                                Méthode de paiement
                            </TableHead>
                            <TableHead className="px-5 py-3">
                                Receveur
                            </TableHead>
                            <TableHead className="px-5 py-3 text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paiements.data.map((paiement) => {
                            const etudiant = paiement.inscription?.etudiant;
                            const nomEtudiant = etudiant
                                ? `${etudiant.nom} ${etudiant.prenom}`
                                : '—';
                            const inscriptionId = paiement.inscription?.id;

                            return (
                                <TableRow key={paiement.id}>
                                    <TableCell className="px-5 py-3 text-sm font-medium text-muted-foreground tabular-nums">
                                        {paiement.reference}
                                    </TableCell>

                                    <TableCell className="px-5 py-3 text-right font-semibold tabular-nums">
                                        {fmt(paiement.montant)}
                                    </TableCell>

                                    <TableCell className="px-5 py-3 text-sm">
                                        {nomEtudiant}
                                    </TableCell>

                                    <TableCell className="px-5 py-3 text-sm text-muted-foreground tabular-nums">
                                        {paiement.date_paiement
                                            ? formatDate(
                                                  new Date(
                                                      paiement.date_paiement,
                                                  ),
                                              )
                                            : '—'}
                                    </TableCell>

                                    <TableCell className="px-5 py-3">
                                        <span
                                            className={cn(
                                                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                                                couleurMethode(
                                                    paiement.methode_paiement ??
                                                        '',
                                                ),
                                            )}
                                        >
                                            {paiement.methode_paiement || '—'}
                                        </span>
                                    </TableCell>

                                    <TableCell className="px-5 py-3 text-sm text-muted-foreground">
                                        {paiement.nom_receveur || '—'}
                                    </TableCell>

                                    <TableCell className="px-5 py-3 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            {inscriptionId && (
                                                <Button
                                                    asChild
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-muted-foreground"
                                                >
                                                    <Link
                                                        href={
                                                            inscriptionShow(
                                                                inscriptionId,
                                                            ).url
                                                        }
                                                        aria-label={`Voir l'inscription de ${nomEtudiant}`}
                                                        title="Voir l'inscription"
                                                    >
                                                        <Eye
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                    </Link>
                                                </Button>
                                            )}
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-muted-foreground"
                                            >
                                                <a
                                                    href={
                                                        recu(
                                                            Number(paiement.id),
                                                        ).url
                                                    }
                                                    target="_blank"
                                                    rel="noopener"
                                                    aria-label={`Télécharger le reçu ${paiement.reference}`}
                                                    title="Télécharger le reçu"
                                                >
                                                    <Download
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </a>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                aria-label={`Supprimer le paiement ${paiement.reference}`}
                                                title="Supprimer le paiement"
                                                onClick={() =>
                                                    setPaiementASupprimer({
                                                        id: Number(paiement.id),
                                                        reference:
                                                            paiement.reference,
                                                        montant:
                                                            paiement.montant,
                                                    })
                                                }
                                            >
                                                <Trash2
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>

                {paiements.links && paiements.links.length > 3 && (
                    <div className="border-t px-5 pb-3">
                        <PaginationLinks links={paiements.links} />
                    </div>
                )}
            </Card>

            <PaiementDeleteDialog
                paiement={paiementASupprimer}
                onFermer={() => setPaiementASupprimer(null)}
            />
        </>
    );
};

export default PaiementTable;
