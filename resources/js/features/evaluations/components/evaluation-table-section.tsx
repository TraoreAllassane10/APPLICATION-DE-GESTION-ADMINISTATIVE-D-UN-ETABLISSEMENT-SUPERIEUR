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
import { cn } from '@/lib/utils';
import { EvaluationData } from '@/pages/evaluation/Index';
import { Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import {
    ChevronDown,
    ClipboardList,
    Eye,
    PenBox,
    Pencil,
    Trash2,
} from 'lucide-react';
import useEvaluation from '../hooks/useEvaluation';
import useEvaluationProfesseur from '../hooks/useEvaluationProfesseur';
import AvancementSaisie from './AvancementSaisie';

interface EvaluationTableSectionProps {
    evaluations: EvaluationData;
}

const enTete = 'h-auto px-6 py-3 text-xs text-secondary-foreground';
const cellule = 'px-6 py-3 text-sm';

// Couleur de la pastille selon le type d'évaluation (TypeEvaluationEnum)
const styleType: Record<string, string> = {
    Interrogation:
        'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
    Devoir: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    Examen: 'bg-pink-50 text-pink-800 dark:bg-pink-950 dark:text-pink-200',
};

const pastille =
    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium';

const EvaluationTableSection = ({
    evaluations,
}: EvaluationTableSectionProps) => {
    const { deleteEvaluation } = useEvaluation();
    const { deleteEvaluation: professeurDeleteEvaluation } =
        useEvaluationProfesseur();

    const pathname = window.location.pathname;
    const estProfesseur = pathname.startsWith('/professeur');

    const handleDelete = async (id: number) => {
        if (estProfesseur) {
            await professeurDeleteEvaluation(id);

            return;
        }
        await deleteEvaluation(id);
    };

    const lignes = evaluations.data ?? [];
    const links = evaluations.links ?? [];

    return (
        <Card
            role="region"
            aria-label="Liste des évaluations"
            className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
        >
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted hover:bg-muted">
                        <TableHead className={enTete}>Titre</TableHead>
                        <TableHead className={enTete}>Type</TableHead>
                        <TableHead className={enTete}>Date</TableHead>
                        <TableHead className={enTete}>Barème</TableHead>
                        <TableHead className={enTete}>Coeff.</TableHead>
                        <TableHead className={enTete}>Matière</TableHead>
                        <TableHead className={enTete}>Période</TableHead>
                        <TableHead className={enTete}>Notes saisies</TableHead>
                        <TableHead className={cn(enTete, 'w-[120px]')}>
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {lignes.length === 0 ? (
                        <TableRow className="hover:bg-transparent">
                            <TableCell colSpan={9} className="py-16">
                                <div className="flex flex-col items-center gap-3 text-center">
                                    <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                        <ClipboardList
                                            className="size-6"
                                            aria-hidden
                                        />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">
                                            Aucune évaluation trouvée
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Modifiez vos filtres ou créez une
                                            nouvelle évaluation.
                                        </p>
                                    </div>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        lignes.map((evaluation) => {
                            const lienModification = estProfesseur
                                ? `/professeur/evaluations/${evaluation.id}/edit`
                                : `/evaluations/${evaluation.id}/edit`;

                            const lienSaisieNote = estProfesseur
                                ? `/professeur/notes/${evaluation.id}/create-note`
                                : `/notes/${evaluation.id}/create-note`;

                            return (
                                <TableRow key={evaluation.id} className="group">
                                    <TableCell
                                        className={cn(cellule, 'font-medium')}
                                    >
                                        {evaluation.titre}
                                    </TableCell>

                                    <TableCell className={cellule}>
                                        <span
                                            className={cn(
                                                pastille,
                                                styleType[evaluation.type] ??
                                                    'bg-muted text-secondary-foreground',
                                            )}
                                        >
                                            {evaluation.type}
                                        </span>
                                    </TableCell>

                                    <TableCell
                                        className={cn(
                                            cellule,
                                            'text-muted-foreground tabular-nums',
                                        )}
                                    >
                                        {evaluation.date
                                            ? dayjs(evaluation.date).format(
                                                  'DD/MM/YYYY',
                                              )
                                            : '—'}
                                    </TableCell>

                                    <TableCell
                                        className={cn(cellule, 'tabular-nums')}
                                    >
                                        / {evaluation.note_maximale}
                                    </TableCell>

                                    <TableCell
                                        className={cn(cellule, 'tabular-nums')}
                                    >
                                        {evaluation.coefficient}
                                    </TableCell>

                                    <TableCell className={cellule}>
                                        {evaluation.enseignement?.cours?.nom ??
                                            '—'}
                                    </TableCell>

                                    <TableCell className={cellule}>
                                        {evaluation.periode_academique ? (
                                            <span
                                                className={cn(
                                                    pastille,
                                                    'bg-muted text-secondary-foreground',
                                                )}
                                            >
                                                {
                                                    evaluation
                                                        .periode_academique
                                                        .libelle
                                                }
                                            </span>
                                        ) : (
                                            '—'
                                        )}
                                    </TableCell>

                                    <TableCell className={cellule}>
                                        <AvancementSaisie
                                            saisies={Number(
                                                evaluation.notes_saisies ?? 0,
                                            )}
                                            attendues={Number(
                                                evaluation.notes_attendues ?? 0,
                                            )}
                                        />
                                    </TableCell>

                                    <TableCell
                                        className={cn(cellule, 'text-right')}
                                    >
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    aria-label={`Actions pour ${evaluation.titre}`}
                                                    className="h-8 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                                                >
                                                    Actions
                                                    <ChevronDown
                                                        className="size-3"
                                                        aria-hidden
                                                    />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent
                                                align="end"
                                                className="w-48"
                                            >
                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={lienSaisieNote}
                                                        className="w-full"
                                                    >
                                                        {estProfesseur ? (
                                                            <>
                                                                <Pencil />
                                                                Saisir les notes
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Eye />
                                                                Consulter les
                                                                notes
                                                            </>
                                                        )}
                                                    </Link>
                                                </DropdownMenuItem>

                                                <DropdownMenuItem asChild>
                                                    <Link
                                                        href={lienModification}
                                                    >
                                                        <PenBox className="size-4" />
                                                        Modifier
                                                    </Link>
                                                </DropdownMenuItem>

                                                <DropdownMenuSeparator />

                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleDelete(
                                                            evaluation.id,
                                                        )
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
                            );
                        })
                    )}
                </TableBody>
            </Table>

            {links.length > 3 && (
                <div className="border-t px-6 pb-3">
                    <PaginationLinks links={links} />
                </div>
            )}
        </Card>
    );
};

export default EvaluationTableSection;
