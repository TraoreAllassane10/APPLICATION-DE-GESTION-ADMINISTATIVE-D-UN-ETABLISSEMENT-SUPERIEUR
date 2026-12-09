import PaginationLinks from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { fmt } from '@/utils/util';
import { Link } from '@inertiajs/react';
import { ChevronDown, Folder, History, Trash2 } from 'lucide-react';
import { useState } from 'react';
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

    return (
        <>
            <Card className="overflow-hidden shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/40 hover:bg-muted/40">
                            <TableHead>Reférence</TableHead>
                            <TableHead>Montant</TableHead>
                            <TableHead>Etudiant</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Methode de paiement</TableHead>
                            <TableHead>Nom du receveur</TableHead>

                            <TableHead className="w-[80px]" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paiements.data.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="h-48 text-center"
                                >
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <History className="h-10 w-10 opacity-20" />
                                        <p className="text-sm">
                                            Aucun paiement n'a été trouvé.
                                        </p>
                                        {hasFilters && (
                                            <Button
                                                variant="link"
                                                size="sm"
                                                onClick={onRest}
                                            >
                                                Effacer les filtres
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            paiements.data.map((paiement) => {
                                const date = new Date(paiement.date_paiement);
                                return (
                                    <TableRow
                                        key={paiement.id}
                                        className="group"
                                    >
                                        <TableCell className="text-sm tracking-wide text-muted-foreground">
                                            {paiement.reference}
                                        </TableCell>

                                        <TableCell>
                                            {fmt(paiement.montant)}
                                        </TableCell>

                                        <TableCell className="text-sm tracking-wide">
                                            {
                                                paiement.inscription?.etudiant
                                                    .prenom
                                            }{' '}
                                            {paiement.inscription?.etudiant.nom}
                                        </TableCell>

                                        {/* Date */}
                                        <TableCell className="text-sm text-muted-foreground tabular-nums">
                                            <span>
                                                {date.toLocaleDateString(
                                                    'fr-FR',
                                                    {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric',
                                                    },
                                                )}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-sm tracking-wide text-muted-foreground">
                                            {paiement.methode_paiement}
                                        </TableCell>

                                        <TableCell className="text-sm tracking-wide text-muted-foreground">
                                            {paiement.nom_receveur}
                                        </TableCell>

                                        {/* Actions */}
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100"
                                                    >
                                                        Actions{' '}
                                                        <ChevronDown className="h-3 w-3" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent
                                                    align="end"
                                                    className="w-44"
                                                >
                                                    <DropdownMenuItem asChild>
                                                        <Link
                                                            href={`/inscriptions/${paiement.inscription?.id}`}
                                                            className="flex cursor-pointer items-center gap-2"
                                                        >
                                                            <Folder className="h-4 w-4" />
                                                            Voir son inscription
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                                                        onSelect={() =>
                                                            setPaiementASupprimer(
                                                                {
                                                                    id: Number(
                                                                        paiement.id,
                                                                    ),
                                                                    reference:
                                                                        paiement.reference,
                                                                    montant:
                                                                        paiement.montant,
                                                                },
                                                            )
                                                        }
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                        Supprimer
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}

                        <PaginationLinks links={paiements.links} />
                    </TableBody>
                </Table>
            </Card>

            <PaiementDeleteDialog
                paiement={paiementASupprimer}
                onFermer={() => setPaiementASupprimer(null)}
            />
        </>
    );
};

export default PaiementTable;
