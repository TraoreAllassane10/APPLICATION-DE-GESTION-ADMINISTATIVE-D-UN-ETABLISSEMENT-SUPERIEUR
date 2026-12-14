import { Card } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import { createEvaluationData } from '@/features/evaluations/validations/createEvaluationSchema';
import { BookOpen } from 'lucide-react';
import { Control, Controller } from 'react-hook-form';

interface EvaluationEnseignementSectionProps {
    control: Control<createEvaluationData>;
    enseignements: Enseignement[];
}

const EvaluationEnseignementSection = ({
    control,
    enseignements,
}: EvaluationEnseignementSectionProps) => {
    return (
        <Card
            role="region"
            aria-labelledby="titre-enseignement"
            className="gap-6 rounded-lg p-6 shadow-sm"
        >
            <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded bg-muted text-secondary-foreground">
                    <BookOpen className="size-4" aria-hidden />
                </div>
                <div>
                    <h2
                        id="titre-enseignement"
                        className="text-lg font-semibold text-chart-3 dark:text-foreground"
                    >
                        Enseignement
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Sélectionnez l'enseignement concerné par l'évaluation.
                    </p>
                </div>
            </div>

            <Controller
                name="enseignement_id"
                control={control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name}>
                            Enseignement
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
                                <SelectValue placeholder="Sélectionner un enseignement" />
                            </SelectTrigger>

                            <SelectContent>
                                {enseignements.length === 0 ? (
                                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                        Aucun enseignement disponible
                                    </div>
                                ) : (
                                    enseignements.map((item) => (
                                        <SelectItem
                                            key={item.id}
                                            value={item.id.toString()}
                                        >
                                            {item.cours?.nom} —{' '}
                                            {item.niveaux
                                                ?.map((niveau) => niveau.nom)
                                                .join(', ')}
                                            {item.professeur?.nom_prenom
                                                ? ` (${item.professeur.nom_prenom})`
                                                : ''}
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

export default EvaluationEnseignementSection;
