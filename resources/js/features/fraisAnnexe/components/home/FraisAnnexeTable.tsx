import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { FraisAnnexe } from '@/features/fraisAnnexe/types/fraisAnnexe.types';
import { fmt } from '@/utils/util';
import { Edit, Trash } from 'lucide-react';

interface FraisAnnexeTableProps {
    frais: FraisAnnexe[];
    anneeTravailId: number | null;
    onModifier: (frais: FraisAnnexe) => void;
    onSupprimer: (frais: FraisAnnexe) => void;
}

// Tableau des frais annexes par année avec leurs actions
export default function FraisAnnexeTable({
    frais,
    anneeTravailId,
    onModifier,
    onSupprimer,
}: FraisAnnexeTableProps) {
    return (
        <Card>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted">
                            <TableHead>Année universitaire</TableHead>
                            <TableHead>Montant</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {frais.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="text-center text-muted-foreground"
                                >
                                    Aucun frais annexe défini. Les inscriptions
                                    sont impossibles tant qu'une année n'a pas
                                    ses frais annexes.
                                </TableCell>
                            </TableRow>
                        )}

                        {frais.map((ligne) => {
                            const libelle =
                                ligne.annee?.libelle ?? 'Année inconnue';

                            return (
                                <TableRow key={ligne.id}>
                                    <TableCell className="flex items-center gap-2">
                                        {libelle}
                                        {ligne.annee_universitaire_id ===
                                            anneeTravailId && (
                                            <Badge variant="secondary">
                                                Année de travail
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="tabular-nums">
                                        {fmt(ligne.montant)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onModifier(ligne)
                                                }
                                                aria-label={`Modifier les frais annexes de ${libelle}`}
                                                className="cursor-pointer text-blue-600 hover:text-blue-800"
                                            >
                                                <Edit size={20} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSupprimer(ligne)
                                                }
                                                aria-label={`Supprimer les frais annexes de ${libelle}`}
                                                className="cursor-pointer text-red-600 hover:text-red-800"
                                            >
                                                <Trash size={20} />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
