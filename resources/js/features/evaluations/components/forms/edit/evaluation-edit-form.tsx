import { Button } from '@/components/ui/button';
import {
    ChampEvaluationEdit,
    Evaluation,
    EvaluationEditValeurs,
} from '@/features/evaluations/types/evaluation.types';
import type { RouteFormDefinition } from '@/wayfinder';
import { Form, Link } from '@inertiajs/react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import EvaluationEditInformationsSection from './evaluation-edit-informations-section';

interface EvaluationFormProps {
    evaluation: Evaluation;
    type_evaluations: string[];
    retourUrl: string;
    /** Route de modification : EvaluationController ou ProfesseurEvaluationController (.update.form(id)) */
    formulaire: RouteFormDefinition<'post'>;
}

const EvaluationEditForm = ({
    evaluation,
    type_evaluations,
    retourUrl,
    formulaire,
}: EvaluationFormProps) => {
    // Valeurs actuelles de l'évaluation ; elles sont envoyées par les champs nommés du <Form>
    const [valeurs, setValeurs] = useState<EvaluationEditValeurs>({
        type: String(evaluation.type ?? ''),
        titre: evaluation.titre ?? '',
        date: evaluation.date ?? '',
        coefficient: String(evaluation.coefficient ?? 1),
        note_maximale: String(evaluation.note_maximale ?? 20),
    });

    return (
        <Form
            {...formulaire}
            className="flex flex-col gap-6"
            noValidate
            onSuccess={() => toast.success('Evaluation modifiée avec succès')}
            onError={(errors) => {
                // Erreur globale du serveur (ex. barème incompatible avec les notes saisies)
                if (errors.formulaire) {
                    toast.error(errors.formulaire);
                }
            }}
        >
            {({ errors, processing, clearErrors }) => {
                // L'erreur d'un champ disparaît dès qu'on le modifie
                const changer = (
                    champ: ChampEvaluationEdit,
                    valeur: string,
                ) => {
                    setValeurs((actuelles) => ({
                        ...actuelles,
                        [champ]: valeur,
                    }));
                    clearErrors(champ);
                };

                return (
                    <>
                        <EvaluationEditInformationsSection
                            valeurs={valeurs}
                            errors={errors}
                            onChange={changer}
                            type_evaluations={type_evaluations}
                        />

                        <div className="flex flex-wrap items-center justify-end gap-3">
                            <Button type="button" variant="outline" asChild>
                                <Link href={retourUrl}>Annuler</Link>
                            </Button>

                            <Button type="submit" disabled={processing}>
                                {processing ? (
                                    <Loader2
                                        className="size-4 animate-spin"
                                        aria-hidden
                                    />
                                ) : (
                                    <CheckCircle2
                                        className="size-4"
                                        aria-hidden
                                    />
                                )}
                                {processing
                                    ? "Modification de l'évaluation…"
                                    : "Modifier l'évaluation"}
                            </Button>
                        </div>
                    </>
                );
            }}
        </Form>
    );
};

export default EvaluationEditForm;
