import AnneeAcademiqueController from '@/actions/App/Modules/AnneeAcademique/controllers/AnneeAcademiqueController';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { AnneeAvecInscrits } from '@/features/annee/types/annee.types';
import { Link } from '@inertiajs/react';
import { Edit, Trash } from 'lucide-react';

interface AnneeTableProps {
    annees: AnneeAvecInscrits[];
    onSupprimer: (annee: AnneeAvecInscrits) => void;
}

// Tableau des années académiques avec leurs actions
export default function AnneeTable({ annees, onSupprimer }: AnneeTableProps) {
    return (
        <Card>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted">
                            <TableHead>Libellé</TableHead>
                            <TableHead>Date de début</TableHead>
                            <TableHead>Date de fin</TableHead>
                            <TableHead>Inscrits</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {annees.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={5}
                                    className="text-center text-muted-foreground"
                                >
                                    Aucune année académique enregistrée.
                                </TableCell>
                            </TableRow>
                        )}

                        {annees.map((annee) => {
                            // Une année avec des inscrits ne peut pas être supprimée (contrôle aussi côté serveur)
                            const suppressionImpossible =
                                annee.nombre_inscrits > 0;

                            return (
                                <TableRow key={annee.id}>
                                    <TableCell>{annee.libelle}</TableCell>
                                    <TableCell>{annee.date_debut}</TableCell>
                                    <TableCell>{annee.date_fin}</TableCell>
                                    <TableCell>
                                        {annee.nombre_inscrits}
                                    </TableCell>
                                    <TableCell className="flex gap-2">
                                        <Link
                                            href={AnneeAcademiqueController.edit(
                                                annee.id,
                                            )}
                                            aria-label={`Modifier l'année ${annee.libelle}`}
                                        >
                                            <Edit
                                                size={20}
                                                className="text-blue-600 hover:text-blue-800"
                                            />
                                        </Link>

                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                {/* span : un bouton désactivé ne déclenche pas le survol */}
                                                <span>
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            suppressionImpossible
                                                        }
                                                        onClick={() =>
                                                            onSupprimer(annee)
                                                        }
                                                        aria-label={`Supprimer l'année ${annee.libelle}`}
                                                        className="cursor-pointer text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:text-muted-foreground"
                                                    >
                                                        <Trash size={20} />
                                                    </button>
                                                </span>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                {suppressionImpossible
                                                    ? `Suppression impossible : ${annee.nombre_inscrits} inscrit(s)`
                                                    : 'Supprimer'}
                                            </TooltipContent>
                                        </Tooltip>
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
