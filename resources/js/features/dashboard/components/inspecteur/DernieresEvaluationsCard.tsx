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
import { evaluations } from '@/routes';
import { create as notesCreate } from '@/routes/notes';
import type { RouteDefinition } from '@/wayfinder';
import { Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import { ClipboardList } from 'lucide-react';
import { DerniereEvaluation } from '../../types/dashboard.types';

interface DernieresEvaluationsCardProps {
    dernieresEvaluations: DerniereEvaluation[];
    /** Liste complète (par défaut : évaluations de l'inspecteur et de l'administrateur) */
    lienListe?: RouteDefinition<'get'>;
    /** Page des notes d'une évaluation */
    lienNotes?: (evaluationId: number) => RouteDefinition<'get'>;
    libelleAction?: string;
}

// Badge d'avancement : complet (vert), partiel, ou aucune note
const AvancementSaisie = ({
    saisies,
    attendues,
}: Pick<DerniereEvaluation, 'saisies' | 'attendues'>) => {
    if (attendues === 0) {
        return <span className="text-sm text-muted-foreground">—</span>;
    }

    const complet = saisies >= attendues;

    return (
        <Badge
            variant={complet ? 'default' : 'outline'}
            className={
                complet
                    ? 'bg-emerald-600 text-white tabular-nums'
                    : 'tabular-nums'
            }
        >
            {saisies} / {attendues}
        </Badge>
    );
};

const DernieresEvaluationsCard = ({
    dernieresEvaluations,
    lienListe = evaluations(),
    lienNotes = notesCreate,
    libelleAction = 'Voir les notes',
}: DernieresEvaluationsCardProps) => {
    return (
        <Card className="gap-4 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-foreground">
                        Dernières évaluations
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Les plus récentes de la période, avec la saisie des
                        notes
                    </p>
                </div>
                <Link
                    href={lienListe}
                    className="text-sm font-medium text-primary hover:underline"
                >
                    Tout voir
                </Link>
            </div>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted hover:bg-muted">
                            <TableHead>Évaluation</TableHead>
                            <TableHead>Matière</TableHead>
                            <TableHead>Classe</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Notes saisies</TableHead>
                            <TableHead className="text-right">
                                <span className="sr-only">Action</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {dernieresEvaluations.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="h-32 text-center"
                                >
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <ClipboardList
                                            className="size-10 opacity-20"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm">
                                            Aucune évaluation sur cette période.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            dernieresEvaluations.map((evaluation) => (
                                <TableRow key={evaluation.id}>
                                    <TableCell>
                                        <p className="font-medium">
                                            {evaluation.titre}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {evaluation.type}
                                        </p>
                                    </TableCell>
                                    <TableCell>
                                        <p>{evaluation.matiere ?? '—'}</p>
                                        {evaluation.professeur && (
                                            <p className="text-xs text-muted-foreground">
                                                {evaluation.professeur}
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {evaluation.classes || '—'}
                                    </TableCell>
                                    <TableCell className="tabular-nums">
                                        {evaluation.date
                                            ? dayjs(evaluation.date).format(
                                                  'DD/MM/YYYY',
                                              )
                                            : '—'}
                                    </TableCell>
                                    <TableCell>
                                        <AvancementSaisie
                                            saisies={evaluation.saisies}
                                            attendues={evaluation.attendues}
                                        />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Link
                                            href={lienNotes(evaluation.id)}
                                            className="text-sm font-medium whitespace-nowrap text-primary hover:underline"
                                        >
                                            {libelleAction}
                                            <span className="sr-only">
                                                {' '}
                                                de {evaluation.titre}
                                            </span>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </Card>
    );
};

export default DernieresEvaluationsCard;
