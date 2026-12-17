import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { School } from 'lucide-react';
import { ClasseProfesseur } from '../../types/dashboard.types';

interface MesClassesCardProps {
    classes: ClasseProfesseur[];
}

const formatMoyenne = (moyenne: number | null) =>
    moyenne === null
        ? '—'
        : new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(
              moyenne,
          );

const MesClassesCard = ({ classes }: MesClassesCardProps) => {
    return (
        <Card className="gap-4 p-6 shadow-sm">
            <div>
                <h3 className="text-lg font-semibold text-foreground">
                    Mes classes
                </h3>
                <p className="text-sm text-muted-foreground">
                    Évaluations, saisie des notes et moyennes de la période, par
                    matière et par classe
                </p>
            </div>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted hover:bg-muted">
                            <TableHead>Classe</TableHead>
                            <TableHead>Matière</TableHead>
                            <TableHead className="text-right">
                                Inscrits
                            </TableHead>
                            <TableHead className="text-right">
                                Évaluations
                            </TableHead>
                            <TableHead className="min-w-40">
                                Saisie des notes
                            </TableHead>
                            <TableHead className="text-right">
                                Moyenne
                            </TableHead>
                            <TableHead className="text-right">
                                Min / Max
                            </TableHead>
                            <TableHead className="text-right">
                                Sous 10
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {classes.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-32 text-center"
                                >
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <School
                                            className="size-10 opacity-20"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm">
                                            Aucun enseignement ne vous est
                                            attribué cette année.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            classes.map((ligne) => (
                                <TableRow
                                    key={`${ligne.enseignementId}-${ligne.niveauId}`}
                                >
                                    <TableCell className="font-medium">
                                        {ligne.classe}
                                    </TableCell>
                                    <TableCell>{ligne.matiere}</TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {ligne.inscrits}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {ligne.evaluations}
                                    </TableCell>
                                    <TableCell>
                                        {ligne.tauxSaisie === null ? (
                                            <span className="text-sm text-muted-foreground">
                                                Aucune note attendue
                                            </span>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Progress
                                                    value={ligne.tauxSaisie}
                                                    className="h-2"
                                                    aria-label={`Saisie des notes de ${ligne.matiere} en ${ligne.classe}`}
                                                />
                                                <span className="w-10 text-right text-sm tabular-nums">
                                                    {ligne.tauxSaisie} %
                                                </span>
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right font-medium tabular-nums">
                                        {formatMoyenne(ligne.moyenne)}
                                    </TableCell>
                                    <TableCell className="text-right whitespace-nowrap tabular-nums">
                                        {ligne.minimum === null
                                            ? '—'
                                            : `${formatMoyenne(ligne.minimum)} / ${formatMoyenne(ligne.maximum)}`}
                                    </TableCell>
                                    <TableCell
                                        className={`text-right tabular-nums ${ligne.sousDix > 0 ? 'font-medium text-destructive' : ''}`}
                                    >
                                        {ligne.moyenne === null
                                            ? '—'
                                            : ligne.sousDix}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <p className="text-xs text-muted-foreground">
                Moyennes sur 20 de votre matière, calculées à partir des notes
                saisies. « Sous 10 » : nombre d’étudiants sous la moyenne.
            </p>
        </Card>
    );
};

export default MesClassesCard;
