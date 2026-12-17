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
import { SectionEvaluationProps } from '@/features/evaluations/types/evaluation.types';
import { BookOpen } from 'lucide-react';

interface EvaluationEnseignementSectionProps extends SectionEvaluationProps {
    enseignements: Enseignement[];
}

const EvaluationEnseignementSection = ({
    valeurs,
    errors,
    onChange,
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

            <Field data-invalid={!!errors.enseignement_id}>
                <FieldLabel htmlFor="enseignement_id">Enseignement</FieldLabel>

                <Select
                    name="enseignement_id"
                    value={valeurs.enseignement_id}
                    onValueChange={(valeur) =>
                        onChange('enseignement_id', valeur)
                    }
                >
                    <SelectTrigger
                        id="enseignement_id"
                        className="h-11 w-full"
                        aria-invalid={!!errors.enseignement_id}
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

                {errors.enseignement_id && (
                    <FieldError
                        errors={[{ message: errors.enseignement_id }]}
                    />
                )}
            </Field>
        </Card>
    );
};

export default EvaluationEnseignementSection;
