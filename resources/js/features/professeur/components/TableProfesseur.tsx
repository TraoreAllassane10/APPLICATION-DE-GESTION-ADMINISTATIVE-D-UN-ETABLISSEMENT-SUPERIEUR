import ProfesseurController from '@/actions/App/Modules/Professeur/Controllers/ProfesseurController';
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
import { Meta } from '@/types';
import { Link } from '@inertiajs/react';
import { ChevronDown, Edit, Folder, Trash2, UserRound } from 'lucide-react';
import { Professeur } from '../types/professeur.types';

interface TableProfesseurProps {
    professeurs: {
        data: Professeur[];
        meta: Meta;
    };
    // Ouvre la confirmation de suppression
    onSupprimer: (professeur: Professeur) => void;
}

const enTete = 'h-auto px-6 py-3 text-xs text-secondary-foreground';
const cellule = 'px-6 py-3 text-sm';

// Initiales (deux premiers mots du nom)
const initiales = (nom?: string) =>
    (nom ?? '')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((mot) => mot[0]?.toUpperCase())
        .join('');

const TableProfesseur = ({
    professeurs,
    onSupprimer,
}: TableProfesseurProps) => {
    return (
        <Card
            role="region"
            aria-label="Liste des enseignants"
            className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
        >
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted hover:bg-muted">
                        <TableHead className={enTete}>Nom et prénom</TableHead>
                        <TableHead className={enTete}>Matricule</TableHead>
                        <TableHead className={enTete}>
                            Date de naissance
                        </TableHead>
                        <TableHead className={enTete}>Spécialité</TableHead>
                        <TableHead className={enTete}>Grade</TableHead>
                        <TableHead className={`${enTete} w-[100px] text-right`}>
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {professeurs.data.length === 0 ? (
                        <TableRow className="hover:bg-transparent">
                            <TableCell colSpan={6} className="h-48 text-center">
                                <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground">
                                    <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                                        <UserRound
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <p className="text-sm">
                                        Aucun enseignant trouvé.
                                    </p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        professeurs.data.map((prof) => (
                            <TableRow key={prof.id} className="group">
                                <TableCell className={cellule}>
                                    <Link
                                        href={ProfesseurController.show(
                                            prof.id,
                                        )}
                                        className="inline-flex items-center gap-3 font-medium text-foreground hover:text-primary"
                                    >
                                        <span
                                            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                                            aria-hidden="true"
                                        >
                                            {initiales(prof.nom_prenom)}
                                        </span>
                                        {prof.nom_prenom}
                                    </Link>
                                </TableCell>

                                <TableCell className={cellule}>
                                    <span className="inline-flex items-center rounded bg-muted px-2 py-1 text-xs font-medium text-secondary-foreground tabular-nums">
                                        {prof.matricule}
                                    </span>
                                </TableCell>

                                <TableCell
                                    className={`${cellule} tabular-nums`}
                                >
                                    {prof.date_naissance}
                                </TableCell>

                                <TableCell className={cellule}>
                                    {prof.specialite}
                                </TableCell>

                                <TableCell
                                    className={`${cellule} tabular-nums`}
                                >
                                    {prof.annee_academiques?.[0]?.pivot
                                        ?.grade ?? '—'}
                                </TableCell>

                                {/* Actions */}
                                <TableCell className={`${cellule} text-right`}>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                aria-label={`Actions pour ${prof.nom_prenom}`}
                                                className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                                            >
                                                Actions{' '}
                                                <ChevronDown
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent
                                            align="end"
                                            className="w-44"
                                        >
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={ProfesseurController.show(
                                                        prof.id,
                                                    )}
                                                    className="flex cursor-pointer items-center gap-2"
                                                >
                                                    <Folder className="size-4" />
                                                    Dossier
                                                </Link>
                                            </DropdownMenuItem>

                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href={ProfesseurController.edit(
                                                        prof.id,
                                                    )}
                                                    className="flex cursor-pointer items-center gap-2"
                                                >
                                                    <Edit className="size-4" />
                                                    Modifier
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onSupprimer(prof)
                                                }
                                                className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                                            >
                                                <Trash2 className="size-4" />
                                                Supprimer
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {/* Pagination (hors du tableau) */}
            {professeurs.meta.links.length > 3 && (
                <div className="border-t px-6 pb-3">
                    <PaginationLinks links={professeurs.meta.links} />
                </div>
            )}
        </Card>
    );
};

export default TableProfesseur;
