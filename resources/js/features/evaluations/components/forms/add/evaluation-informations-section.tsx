import { Card } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { SectionEvaluationProps } from '@/features/evaluations/types/evaluation.types';
import { GraduationCap } from 'lucide-react';

interface EvaluationInformationsSectionProps extends SectionEvaluationProps {
    type_evaluations: string[];
}

// Message d'erreur d'un champ, au format attendu par FieldError
const Erreur = ({ message }: { message?: string }) =>
    message ? <FieldError errors={[{ message }]} /> : null;

const EvaluationInformationsSection = ({
    valeurs,
    errors,
    onChange,
    type_evaluations,
}: EvaluationInformationsSectionProps) => {
    return (
        <Card
            role="region"
            aria-labelledby="titre-info-evaluation"
            className="gap-6 rounded-lg p-6 shadow-sm"
        >
            <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded bg-muted text-secondary-foreground">
                    <GraduationCap className="size-4" aria-hidden />
                </div>
                <div>
                    <h2
                        id="titre-info-evaluation"
                        className="text-lg font-semibold text-chart-3 dark:text-foreground"
                    >
                        Informations de l'évaluation
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Configurez les caractéristiques de l'évaluation.
                    </p>
                </div>
            </div>

            <div className="flex flex-col gap-6">
                {/* Type */}
                <Field data-invalid={!!errors.type}>
                    <FieldLabel htmlFor="type">Type d'évaluation</FieldLabel>

                    <Select
                        name="type"
                        value={valeurs.type}
                        onValueChange={(valeur) => onChange('type', valeur)}
                    >
                        <SelectTrigger
                            id="type"
                            className="h-11 w-full"
                            aria-invalid={!!errors.type}
                        >
                            <SelectValue placeholder="Sélectionner un type" />
                        </SelectTrigger>

                        <SelectContent>
                            {type_evaluations.map((type) => (
                                <SelectItem key={type} value={type}>
                                    {type}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Erreur message={errors.type} />
                </Field>

                {/* Titre */}
                <Field data-invalid={!!errors.titre}>
                    <FieldLabel htmlFor="titre">Titre</FieldLabel>

                    <Input
                        id="titre"
                        name="titre"
                        value={valeurs.titre}
                        onChange={(e) => onChange('titre', e.target.value)}
                        aria-invalid={!!errors.titre}
                        placeholder="Ex. Examen final de Mathématiques financières"
                        className="h-11"
                    />

                    <Erreur message={errors.titre} />
                </Field>

                {/* Date */}
                <Field data-invalid={!!errors.date}>
                    <FieldLabel htmlFor="date">Date</FieldLabel>

                    <Input
                        id="date"
                        name="date"
                        type="date"
                        value={valeurs.date}
                        onChange={(e) => onChange('date', e.target.value)}
                        aria-invalid={!!errors.date}
                        className="h-11 tabular-nums"
                    />

                    <Erreur message={errors.date} />
                </Field>

                {/* Coefficient + note maximale */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <Field data-invalid={!!errors.coefficient}>
                        <FieldLabel htmlFor="coefficient">
                            Coefficient
                        </FieldLabel>

                        <Input
                            id="coefficient"
                            name="coefficient"
                            type="number"
                            min={1}
                            value={valeurs.coefficient}
                            onChange={(e) =>
                                onChange('coefficient', e.target.value)
                            }
                            aria-invalid={!!errors.coefficient}
                            className="h-11 tabular-nums"
                        />

                        <Erreur message={errors.coefficient} />
                    </Field>

                    <Field data-invalid={!!errors.note_maximale}>
                        <FieldLabel htmlFor="note_maximale">
                            Note maximale
                        </FieldLabel>

                        <Input
                            id="note_maximale"
                            name="note_maximale"
                            type="number"
                            min={1}
                            value={valeurs.note_maximale}
                            onChange={(e) =>
                                onChange('note_maximale', e.target.value)
                            }
                            aria-invalid={!!errors.note_maximale}
                            className="h-11 tabular-nums"
                        />

                        <Erreur message={errors.note_maximale} />
                    </Field>
                </div>
            </div>
        </Card>
    );
};

export default EvaluationInformationsSection;
