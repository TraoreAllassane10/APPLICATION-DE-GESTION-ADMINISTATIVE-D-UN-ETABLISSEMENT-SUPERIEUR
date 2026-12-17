import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { SharedData } from '@/types';
import { formatRang } from '@/utils/util';
import { Link, usePage } from '@inertiajs/react';
import { Check, Lock, Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { appreciationSuggeree, appreciations } from '../constants/data';
import { Moyenne } from '../types/moyennes.types';
import { formatAppreciation, formatNote } from '../utils';

interface MoyenneTableauSectionProps {
    moyennes: Moyenne[];
    coefficient: string;
    onChangeCoefficient: (value: string) => void;
    onUpdateCoefficient: () => Promise<void>;
    onUpdateAppreciation: (moyenneId: number, appreciation: string) => void;
    /** Une appréciation est en cours d'enregistrement : les listes sont désactivées */
    enregistrement?: boolean;
}

// Appréciation d'un étudiant (professeur) : liste, suggestion d'après la moyenne, verrou après publication
const CelluleAppreciation = ({
    moyenne,
    enregistrement,
    onUpdateAppreciation,
}: {
    moyenne: Moyenne;
    enregistrement: boolean;
    onUpdateAppreciation: (moyenneId: number, appreciation: string) => void;
}) => {
    const nom = `${moyenne.nom} ${moyenne.prenom}`;

    if (moyenne.bulletinPublie) {
        return (
            <span className="inline-flex items-center gap-1.5 text-sm">
                {moyenne.appreciation || '—'}
                <Lock
                    className="size-3.5 text-muted-foreground"
                    aria-label="Bulletin publié : appréciation figée"
                />
            </span>
        );
    }

    // Sans moyenne enregistrée, il n'y a rien à apprécier
    if (!moyenne.moyenne_id) {
        return <span className="text-muted-foreground">—</span>;
    }

    const suggestion = appreciationSuggeree(moyenne.moyenne);

    return (
        <div className="flex flex-col items-center gap-1">
            <NativeSelect
                aria-label={`Appréciation de ${nom}`}
                value={moyenne.appreciation ?? ''}
                disabled={enregistrement}
                onChange={(e) =>
                    e.target.value &&
                    onUpdateAppreciation(moyenne.moyenne_id, e.target.value)
                }
            >
                <NativeSelectOption value="" disabled>
                    Choisir…
                </NativeSelectOption>

                {appreciations.map((appreciation) => (
                    <NativeSelectOption key={appreciation} value={appreciation}>
                        {appreciation}
                    </NativeSelectOption>
                ))}
            </NativeSelect>

            {/* Proposée seulement tant qu'aucune appréciation n'est choisie */}
            {suggestion && !moyenne.appreciation && (
                <button
                    type="button"
                    disabled={enregistrement}
                    onClick={() =>
                        onUpdateAppreciation(moyenne.moyenne_id, suggestion)
                    }
                    className="rounded-sm text-xs text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                >
                    Suggestion : {suggestion}
                    <span className="sr-only"> pour {nom}</span>
                </button>
            )}
        </div>
    );
};

const MoyenneTableauSection = ({
    moyennes,
    coefficient,
    onChangeCoefficient,
    onUpdateCoefficient,
    onUpdateAppreciation,
    enregistrement = false,
}: MoyenneTableauSectionProps) => {
    const { user } = usePage<SharedData>().props.auth;

    const [isEditCoefficient, setIsEditCoefficient] = useState(false);
    const isInspecteur = user?.roles?.some(
        (role) => role.name == 'Inspecteur pedagogique',
    );

    return (
        <Card
            role="region"
            aria-label="Tableau des moyennes"
            className="gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
        >
            {isInspecteur && (
                <div className="flex flex-wrap items-center gap-3 border-b px-6 py-4">
                    <label
                        htmlFor="coefficient-bulletin"
                        className="text-sm font-medium"
                    >
                        Coefficient dans le bulletin :
                    </label>
                    <div className="inline-flex items-center gap-2">
                        <Input
                            id="coefficient-bulletin"
                            type="number"
                            value={coefficient}
                            onChange={(e) =>
                                onChangeCoefficient(e.target.value)
                            }
                            disabled={!isEditCoefficient}
                            className="w-24 tabular-nums disabled:bg-muted disabled:opacity-100"
                        />
                        {!isEditCoefficient ? (
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="Modifier le coefficient dans le bulletin"
                                onClick={() => setIsEditCoefficient(true)}
                            >
                                <Pencil className="size-4 text-muted-foreground" />
                            </Button>
                        ) : (
                            <>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    aria-label="Enregistrer le coefficient"
                                    onClick={async () => {
                                        await onUpdateCoefficient();
                                        setIsEditCoefficient(false);
                                    }}
                                >
                                    <Check className="size-4 text-emerald-600" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    aria-label="Annuler la modification du coefficient"
                                    onClick={() => setIsEditCoefficient(false)}
                                >
                                    <X className="size-4 text-destructive" />
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted hover:bg-muted">
                            <TableHead className="w-[52px] px-6">N°</TableHead>
                            <TableHead>Nom et Prénom</TableHead>

                            {moyennes[0]?.evaluations?.map((_, index) => (
                                <TableHead key={index} className="text-center">
                                    Éval. {index + 1}
                                </TableHead>
                            ))}

                            <TableHead className="text-center">
                                Total points
                            </TableHead>
                            <TableHead className="text-center">
                                Moyenne
                            </TableHead>
                            <TableHead className="text-center">Rang</TableHead>
                            <TableHead className="px-6 text-center">
                                Appréciation
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {moyennes.map((moyenne, index) => (
                            <TableRow key={moyenne.id}>
                                <TableCell className="px-6 text-muted-foreground tabular-nums">
                                    {index + 1}
                                </TableCell>

                                <TableCell className="font-medium">
                                    {moyenne.nom} {moyenne.prenom}
                                </TableCell>

                                {moyenne.evaluations.map((evaluation) => {
                                    const isEliminatoire =
                                        (evaluation.note !== null &&
                                            evaluation.note < 10 &&
                                            evaluation.note_maximale === 20) ||
                                        (evaluation.note !== null &&
                                            evaluation.note < 5 &&
                                            evaluation.note_maximale === 10);

                                    return (
                                        <TableCell
                                            key={evaluation.id}
                                            className="text-center tabular-nums"
                                        >
                                            <Link
                                                href={`/notes/${evaluation.id}/create-note`}
                                                className="rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                            >
                                                <span
                                                    className={
                                                        evaluation.note === null
                                                            ? 'text-muted-foreground'
                                                            : isEliminatoire
                                                              ? 'text-destructive'
                                                              : ''
                                                    }
                                                >
                                                    {evaluation.note ?? 'NC'}
                                                </span>

                                                {evaluation.note !== null && (
                                                    <>
                                                        <span>
                                                            /
                                                            {
                                                                evaluation.note_maximale
                                                            }
                                                        </span>
                                                        <span className="ml-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                                                            ×
                                                            {
                                                                evaluation.coefficient
                                                            }
                                                        </span>
                                                    </>
                                                )}
                                            </Link>
                                        </TableCell>
                                    );
                                })}

                                <TableCell className="text-center tabular-nums">
                                    {moyenne.evaluations.length > 0
                                        ? `${moyenne.total_notes} / ${moyenne.diviseur}`
                                        : '—'}
                                </TableCell>

                                <TableCell className="text-center">
                                    <span
                                        className={`font-semibold tabular-nums ${
                                            moyenne.moyenne === null
                                                ? 'text-muted-foreground'
                                                : moyenne.moyenne >= 10
                                                  ? 'text-emerald-700 dark:text-emerald-400'
                                                  : 'text-destructive'
                                        }`}
                                    >
                                        {formatNote(moyenne.moyenne)}
                                    </span>
                                </TableCell>

                                <TableCell className="text-center tabular-nums">
                                    {moyenne.moyenne !== null
                                        ? formatRang(Number(moyenne.rang))
                                        : '—'}
                                </TableCell>

                                <TableCell className="px-6 text-center">
                                    {isInspecteur ? (
                                        moyenne.appreciation ? (
                                            <span
                                                className={`${formatAppreciation(moyenne.appreciation)} inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium`}
                                            >
                                                {moyenne.appreciation}
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                —
                                            </span>
                                        )
                                    ) : (
                                        <CelluleAppreciation
                                            moyenne={moyenne}
                                            enregistrement={enregistrement}
                                            onUpdateAppreciation={
                                                onUpdateAppreciation
                                            }
                                        />
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </Card>
    );
};

export default MoyenneTableauSection;
