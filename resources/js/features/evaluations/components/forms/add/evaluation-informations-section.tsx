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
import { createEvaluationData } from '@/features/evaluations/validations/createEvaluationSchema';
import { GraduationCap } from 'lucide-react';
import { Control, Controller } from 'react-hook-form';

interface EvaluationInformationsSectionProps {
    control: Control<createEvaluationData>;
    type_evaluations: string[];
}

const EvaluationInformationsSection = ({
    control,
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
                <Controller
                    name="type"
                    control={control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>
                                Type d'évaluation
                            </FieldLabel>

                            <Select
                                value={field.value}
                                onValueChange={field.onChange}
                            >
                                <SelectTrigger
                                    id={field.name}
                                    className="h-11 w-full"
                                    aria-invalid={fieldState.invalid}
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

                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                {/* Titre */}
                <Controller
                    name="titre"
                    control={control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>Titre</FieldLabel>

                            <Input
                                id={field.name}
                                {...field}
                                aria-invalid={fieldState.invalid}
                                placeholder="Ex. Examen final de Mathématiques financières"
                                className="h-11"
                            />

                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                {/* Date */}
                <Controller
                    name="date"
                    control={control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name}>Date</FieldLabel>

                            <Input
                                id={field.name}
                                type="date"
                                {...field}
                                aria-invalid={fieldState.invalid}
                                className="h-11 tabular-nums"
                            />

                            {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                            )}
                        </Field>
                    )}
                />

                {/* Coefficient + note maximale */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <Controller
                        name="coefficient"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Coefficient
                                </FieldLabel>

                                <Input
                                    id={field.name}
                                    type="number"
                                    min={1}
                                    name={field.name}
                                    value={field.value ?? ''}
                                    ref={field.ref}
                                    onBlur={field.onBlur}
                                    onChange={(e) => {
                                        field.onChange(
                                            e.target.value === ''
                                                ? undefined
                                                : Number(e.target.value),
                                        );
                                    }}
                                    aria-invalid={fieldState.invalid}
                                    className="h-11 tabular-nums"
                                />

                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="note_maximale"
                        control={control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Note maximale
                                </FieldLabel>

                                <Input
                                    id={field.name}
                                    type="number"
                                    min={1}
                                    name={field.name}
                                    value={field.value ?? ''}
                                    ref={field.ref}
                                    onBlur={field.onBlur}
                                    onChange={(e) => {
                                        field.onChange(
                                            e.target.value === ''
                                                ? 0
                                                : Number(e.target.value),
                                        );
                                    }}
                                    aria-invalid={fieldState.invalid}
                                    className="h-11 tabular-nums"
                                />

                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />
                </div>
            </div>
        </Card>
    );
};

export default EvaluationInformationsSection;
