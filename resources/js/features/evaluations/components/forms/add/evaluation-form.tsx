import { Button } from '@/components/ui/button';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import useEvaluation from '@/features/evaluations/hooks/useEvaluation';
import useEvaluationProfesseur from '@/features/evaluations/hooks/useEvaluationProfesseur';
import {
    createEvaluationData,
    createEvaluationSchema,
} from '@/features/evaluations/validations/createEvaluationSchema';
import { Periode } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@inertiajs/react';
import daysjs from 'dayjs';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import EvaluationEnseignementSection from './evaluation-enseignement-section';
import EvaluationInformationsSection from './evaluation-informations-section';
import EvaluationPeriodeSection from './evaluation-periode-section';
import EvaluationRecapitulatifSection from './evaluation-recapitulatif-section';

interface EvaluationFormProps {
    enseignements: Enseignement[];
    periodes: Periode[];
    type_evaluations: string[];
    /** URL de la liste des évaluations (admin ou espace professeur) */
    retourUrl: string;
}

const EvaluationForm = ({
    enseignements,
    periodes,
    type_evaluations,
    retourUrl,
}: EvaluationFormProps) => {
    const {
        control,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<createEvaluationData>({
        resolver: zodResolver(createEvaluationSchema),
        defaultValues: {
            enseignement_id: '',
            periode: '',
            type: '',
            titre: '',
            date: '',
            coefficient: 1,
            note_maximale: 20,
        },
    });

    // Recuperer les valeurs des champs pour affichages du recap
    const values = watch();
    const selectedEnseignement = enseignements.find(
        (enseignement) => enseignement.id === Number(values.enseignement_id),
    );

    const { createEvaluation, loading } = useEvaluation();
    const {
        createEvaluation: professeurCreateEvaluation,
        loading: ProfesseurLoading,
    } = useEvaluationProfesseur();
    const pathname = window.location.pathname;
    const enCours = loading || ProfesseurLoading;

    const onSubmit = async (data: createEvaluationData) => {
        const formattedDate = daysjs(new Date(data.date)).format('YYYY-MM-DD');

        if (pathname.startsWith('/professeur')) {
            await professeurCreateEvaluation({
                enseignement_id: Number(data.enseignement_id),
                periode_academique_id: Number(data.periode),
                coefficient: data.coefficient,
                titre: data.titre,
                note_maximale: data.note_maximale,
                type: data.type,
                date: formattedDate,
            });

            return;
        }

        await createEvaluation({
            enseignement_id: Number(data.enseignement_id),
            periode_academique_id: Number(data.periode),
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
            <EvaluationEnseignementSection
                control={control}
                enseignements={enseignements}
            />

            <EvaluationPeriodeSection control={control} periodes={periodes} />

            <EvaluationInformationsSection
                control={control}
                type_evaluations={type_evaluations}
            />

            {values.titre && values.enseignement_id && (
                <EvaluationRecapitulatifSection
                    values={values}
                    selectedEnseignement={selectedEnseignement}
                />
            )}

            <div className="flex items-center justify-end gap-3">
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
                        ? "Création de l'évaluation…"
                        : "Créer l'évaluation"}
                </Button>
            </div>
        </form>
    );
};

export default EvaluationForm;
