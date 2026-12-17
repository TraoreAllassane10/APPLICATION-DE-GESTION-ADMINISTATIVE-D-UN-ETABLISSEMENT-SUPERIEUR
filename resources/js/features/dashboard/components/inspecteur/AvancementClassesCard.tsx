import { Badge } from '@/components/ui/badge';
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
import { AvancementClasse } from '../../types/dashboard.types';

interface AvancementClassesCardProps {
    classes: AvancementClasse[];
}

const formatMoyenne = (moyenne: number) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(
        moyenne,
    );

const AvancementClassesCard = ({ classes }: AvancementClassesCardProps) => {
    return (
        <Card className="gap-4 p-6 shadow-sm">
            <div>
                <h3 className="text-lg font-semibold text-foreground">
                    Avancement par classe
                </h3>
                <p className="text-sm text-muted-foreground">
                    Évaluations, saisie des notes et bulletins de la période
                </p>
            </div>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted hover:bg-muted">
                            <TableHead>Classe</TableHead>
                            <TableHead className="text-right">
                                Inscrits
                            </TableHead>
                            <TableHead className="text-right">
                                Enseignements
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
                            <TableHead>Bulletins</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {classes.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="h-32 text-center"
                                >
                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                        <School
                                            className="size-10 opacity-20"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm">
                                            Aucune classe avec des inscrits ou
                                            des enseignements cette année.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            classes.map((classe) => (
                                <TableRow key={classe.id}>
                                    <TableCell className="font-medium">
                                        {classe.nom}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {classe.inscrits}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {classe.enseignements}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {classe.evaluations}
                                    </TableCell>
                                    <TableCell>
                                        {classe.tauxSaisie === null ? (
                                            <span className="text-sm text-muted-foreground">
                                                Aucune note attendue
                                            </span>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Progress
                                                    value={classe.tauxSaisie}
                                                    className="h-2"
                                                    aria-label={`Saisie des notes de ${classe.nom}`}
                                                />
                                                <span className="w-10 text-right text-sm tabular-nums">
                                                    {classe.tauxSaisie} %
                                                </span>
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {classe.moyenne === null ? (
                                            <span className="text-muted-foreground">
                                                —
                                            </span>
                                        ) : (
                                            formatMoyenne(classe.moyenne)
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            <Badge
                                                variant="outline"
                                                title="Brouillons"
                                            >
                                                B {classe.bulletins.brouillons}
                                            </Badge>
                                            <Badge
                                                variant="secondary"
                                                title="Validés"
                                            >
                                                V {classe.bulletins.valides}
                                            </Badge>
                                            <Badge title="Publiés">
                                                P {classe.bulletins.publies}
                                            </Badge>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <p className="text-xs text-muted-foreground">
                Bulletins : B = brouillon, V = validé, P = publié. Moyenne de la
                classe calculée sur ses bulletins générés.
            </p>
        </Card>
    );
};

export default AvancementClassesCard;
