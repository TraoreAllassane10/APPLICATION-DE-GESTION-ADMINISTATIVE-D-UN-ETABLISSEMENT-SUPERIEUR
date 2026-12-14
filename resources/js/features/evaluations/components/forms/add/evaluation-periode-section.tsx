import { Card } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { createEvaluationData } from '@/features/evaluations/validations/createEvaluationSchema';
import { Periode } from '@/types';
import { CalendarDays } from 'lucide-react';
import { Control, Controller } from 'react-hook-form';

interface EvaluationPeriodeSectionProps {
    control: Control<createEvaluationData>;
    periodes: Periode[];
}

const EvaluationPeriodeSection = ({
    control,
    periodes,
}: EvaluationPeriodeSectionProps) => {
    return (
        <Card
            role="region"
            aria-labelledby="titre-periode"
            className="gap-6 rounded-lg p-6 shadow-sm"
        >
            <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded bg-muted text-secondary-foreground">
                    <CalendarDays className="size-4" aria-hidden />
                </div>
                <div>
                    <h2
                        id="titre-periode"
                        className="text-lg font-semibold text-chart-3 dark:text-foreground"
                    >
                        Période académique
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Définissez l'année et la période concernées.
                    </p>
                </div>
            </div>

            <Controller
                name="periode"
                control={control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>Période</FieldLabel>

                        <Select
                            value={field.value}
                            onValueChange={field.onChange}
                        >
                            <SelectTrigger
                                id={field.name}
                                className="h-11 w-full"
                                aria-invalid={fieldState.invalid}
                            >
                                <SelectValue placeholder="Sélectionner une période" />
                            </SelectTrigger>

                            <SelectContent>
                                {periodes.length === 0 ? (
                                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                        Aucune période disponible
                                    </div>
                                ) : (
                                    periodes.map((periode) => (
                                        <SelectItem
                                            key={periode.id}
                                            value={periode.id.toString()}
                                        >
                                            {periode.libelle}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>

                        {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                        )}
                    </Field>
                )}
            />
        </Card>
    );
};

export default EvaluationPeriodeSection;
