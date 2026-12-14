import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { FraisAnnexe } from '@/features/fraisAnnexe/types/fraisAnnexe.types';
import { cn } from '@/lib/utils';
import { fmt } from '@/utils/util';
import { Pencil, ReceiptText, Trash2 } from 'lucide-react';

interface FraisAnnexeTableProps {
    frais: FraisAnnexe[];
    anneeTravailId: number | null;
    onModifier: (frais: FraisAnnexe) => void;
    onSupprimer: (frais: FraisAnnexe) => void;
}

// Classes communes des en-têtes et cellules du tableau
const enTete = 'h-auto px-6 py-3 text-xs text-secondary-foreground';
const cellule = 'px-6 py-3 text-sm';
const boutonIcone =
    'inline-flex size-8 cursor-pointer items-center justify-center rounded transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

// Tableau des frais annexes par année avec leurs actions
export default function FraisAnnexeTable({
    frais,
    anneeTravailId,
    onModifier,
    onSupprimer,
}: FraisAnnexeTableProps) {
    return (
        <Card
            role="region"
            aria-label="Liste des frais annexes par année"
            className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
        >
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted hover:bg-muted">
                        <TableHead className={enTete}>
                            Année universitaire
                        </TableHead>
                        <TableHead className={cn(enTete, 'text-right')}>
                            Montant
                        </TableHead>
                        <TableHead
                            className={cn(enTete, 'w-[120px] text-right')}
                        >
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {frais.length === 0 ? (
                        <TableRow className="hover:bg-transparent">
                            <TableCell colSpan={3} className="h-48 text-center">
                                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                                    <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                        <ReceiptText
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <p className="max-w-md text-sm whitespace-normal">
                                        Aucun frais annexe défini. Les
                                        inscriptions sont impossibles tant
                                        qu'une année n'a pas ses frais annexes.
                                    </p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        frais.map((ligne) => {
                            const libelle =
                                ligne.annee?.libelle ?? 'Année inconnue';
                            const estAnneeTravail =
                                ligne.annee_universitaire_id === anneeTravailId;

                            return (
                                <TableRow
                                    key={ligne.id}
                                    className="hover:bg-background"
                                >
                                    <TableCell className={cellule}>
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={cn(
                                                    'tabular-nums',
                                                    estAnneeTravail
                                                        ? 'font-semibold text-foreground'
                                                        : 'text-foreground',
                                                )}
                                            >
                                                {libelle}
                                            </span>
                                            {estAnneeTravail && (
                                                <Badge className="rounded-full border-transparent bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                    Année de travail
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell
                                        className={cn(
                                            cellule,
                                            'text-right text-foreground tabular-nums',
                                        )}
                                    >
                                        {fmt(ligne.montant)}
                                    </TableCell>
                                    <TableCell
                                        className={cn(cellule, 'text-right')}
                                    >
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onModifier(ligne)
                                                }
                                                aria-label={`Modifier les frais annexes de ${libelle}`}
                                                className={cn(
                                                    boutonIcone,
                                                    'text-muted-foreground hover:bg-muted hover:text-foreground',
                                                )}
                                            >
                                                <Pencil
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSupprimer(ligne)
                                                }
                                                aria-label={`Supprimer les frais annexes de ${libelle}`}
                                                className={cn(
                                                    boutonIcone,
                                                    'text-destructive hover:bg-destructive/10',
                                                )}
                                            >
                                                <Trash2
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>
        </Card>
    );
}
