import PaginationLinks from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { BookOpen, ChevronDown, Sliders, Trash2 } from 'lucide-react';
import { EnseignementData } from '../types/enseignement.types';

const enTete = 'h-auto px-6 py-3 text-xs text-secondary-foreground';
const cellule = 'px-6 py-3 text-sm';

const TableEnseignement = ({
    enseignements,
    hasFilters,
    onReset,
    onOpenModal,
    onGererEnseignement,
    onDelete,
}: {
    enseignements: EnseignementData;
    hasFilters: boolean | string;
    onReset: () => void;
    onOpenModal: () => void;
    onGererEnseignement: React.Dispatch<React.SetStateAction<number | null>>;
    onDelete?: (id: number) => void;
}) => {
    return (
        <Card
            role="region"
            aria-label="Liste des enseignements"
            className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
        >
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted hover:bg-muted">
                        <TableHead className={enTete}>Professeur</TableHead>
                        <TableHead className={enTete}>Cours</TableHead>
                        <TableHead className={enTete}>Classe</TableHead>
                        <TableHead className={`${enTete} w-[100px] text-right`}>
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {enseignements.data.length === 0 ? (
                        <TableRow className="hover:bg-transparent">
                            <TableCell colSpan={4} className="h-48 text-center">
                                <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground">
                                    <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                                        <BookOpen
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <p className="text-sm">
                                        Aucun enseignement trouvé.
                                    </p>
                                    {hasFilters && (
                                        <Button
                                            variant="link"
                                            size="sm"
                                            onClick={onReset}
                                        >
                                            Effacer les filtres
                                        </Button>
                                    )}
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        enseignements.data.map((e) => (
                            <TableRow key={e.id} className="group">
                                <TableCell className={cellule}>
                                    {e.professeur?.nom_prenom ?? '—'}
                                </TableCell>
                                <TableCell className={cellule}>
                                    {e.cours?.nom ?? '—'}
                                </TableCell>
                                <TableCell className={cellule}>
                                    <div className="inline-flex flex-wrap items-center gap-1">
                                        {e.niveaux.map((niveau) => (
                                            <span
                                                key={niveau.id}
                                                className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200"
                                            >
                                                {niveau.nom}
                                            </span>
                                        ))}
                                    </div>
                                </TableCell>

                                {/* Actions */}
                                <TableCell className={`${cellule} text-right`}>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                aria-label={`Actions pour l'enseignement ${e.cours?.nom ?? ''} de ${e.professeur?.nom_prenom ?? ''}`}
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
                                            className="w-52"
                                        >
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    onOpenModal();
                                                    onGererEnseignement(e.id);
                                                }}
                                                className="flex cursor-pointer items-center gap-2 text-muted-foreground"
                                            >
                                                <Sliders className="size-4" />{' '}
                                                Gérer cet enseignement
                                            </DropdownMenuItem>

                                            <Separator />

                                            <DropdownMenuItem
                                                onClick={() => onDelete?.(e.id)}
                                                className="flex cursor-pointer items-center gap-2 text-destructive focus:text-destructive"
                                            >
                                                <Trash2 className="size-4" />{' '}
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
            {enseignements.links?.length > 3 && (
                <div className="border-t px-6 pb-3">
                    <PaginationLinks links={enseignements.links} />
                </div>
            )}
        </Card>
    );
};

export default TableEnseignement;
