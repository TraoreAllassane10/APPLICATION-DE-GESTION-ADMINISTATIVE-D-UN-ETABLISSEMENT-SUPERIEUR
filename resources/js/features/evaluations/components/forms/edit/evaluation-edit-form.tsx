import { Button } from '@/components/ui/button';
import useEvaluation from '@/features/evaluations/hooks/useEvaluation';
import useEvaluationProfesseur from '@/features/evaluations/hooks/useEvaluationProfesseur';
import { Evaluation } from '@/features/evaluations/types/evaluation.types';
import {
    updateEvaluationData,
    updateEvaluationSchema,
} from '@/features/evaluations/validations/updateEvaluationSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import EvaluationEditInformationsSection from './evaluation-edit-informations-section';

interface EvaluationFormProps {
    evaluation: Evaluation;
    type_evaluations: string[];
    retourUrl: string;
}

const EvaluationEditForm = ({
    evaluation,
    type_evaluations,
    retourUrl,
}: EvaluationFormProps) => {
    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm<updateEvaluationData>({
        resolver: zodResolver(updateEvaluationSchema),
        values: {
            type: String(evaluation.type ?? ''),
            titre: evaluation.titre ?? '',
            date: evaluation.date ?? '',
            coefficient: evaluation.coefficient ?? 1,
            note_maximale: evaluation.note_maximale ?? 20,
        },
    });

    const { updateEvaluation, loading } = useEvaluation();
    const {
        updateEvaluation: professeurUpdateEvaluation,
        loading: professeurLoading,
    } = useEvaluationProfesseur();

    const enCours = isSubmitting || loading || professeurLoading;

    const pathname = window.location.pathname;

    const onSubmit = async (data: updateEvaluationData) => {
        const formattedDate = dayjs(new Date(data.date)).format('YYYY-MM-DD');

        if (pathname.startsWith('/professeur')) {
            await professeurUpdateEvaluation(evaluation.id, {
                coefficient: data.coefficient,
                titre: data.titre,
                note_maximale: data.note_maximale,
                type: data.type,
                date: formattedDate,
            });

            return;
        }

        await updateEvaluation(evaluation.id, {
            coefficient: data.coefficient,
            titre: data.titre,
            note_maximale: data.note_maximale,
            type: data.type,
            date: formattedDate,
        });
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-6"
            noValidate
        >
            <EvaluationEditInformationsSection
                control={control}
                type_evaluations={type_evaluations}
            />

            <div className="flex flex-wrap items-center justify-end gap-3">
                <Button type="button" variant="outline" asChild>
                    <Link href={retourUrl}>Annuler</Link>
                </Button>

                <Button type="submit" disabled={enCours}>
                    {enCours ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                    ) : (
                        <CheckCircle2 className="size-4" aria-hidden />
                    )}
                    {enCours
                        ? "Modification de l'évaluation…"
                        : "Modifier l'évaluation"}
                </Button>
            </div>
        </form>
    );
};

export default EvaluationEditForm;
