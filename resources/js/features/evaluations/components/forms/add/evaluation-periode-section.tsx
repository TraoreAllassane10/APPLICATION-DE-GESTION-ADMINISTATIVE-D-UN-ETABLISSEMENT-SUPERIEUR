import { Card } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { SectionEvaluationProps } from '@/features/evaluations/types/evaluation.types';
import { Periode } from '@/types';
import { CalendarDays } from 'lucide-react';

interface EvaluationPeriodeSectionProps extends SectionEvaluationProps {
    periodes: Periode[];
}

const EvaluationPeriodeSection = ({
    valeurs,
    errors,
    onChange,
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

            <Field data-invalid={!!errors.periode_academique_id}>
                <FieldLabel htmlFor="periode_academique_id">Période</FieldLabel>

                <Select
                    name="periode_academique_id"
                    value={valeurs.periode_academique_id}
                    onValueChange={(valeur) =>
                        onChange('periode_academique_id', valeur)
                    }
                >
                    <SelectTrigger
                        id="periode_academique_id"
                        className="h-11 w-full"
                        aria-invalid={!!errors.periode_academique_id}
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

                {errors.periode_academique_id && (
                    <FieldError
                        errors={[{ message: errors.periode_academique_id }]}
                    />
                )}
            </Field>
        </Card>
    );
};

export default EvaluationPeriodeSection;
