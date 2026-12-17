import { Button } from '@/components/ui/button';
import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import {
    ChampEvaluation,
    EvaluationFormValeurs,
} from '@/features/evaluations/types/evaluation.types';
import { Periode } from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';
import { Form, Link } from '@inertiajs/react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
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
    /** Route d'enregistrement : EvaluationController ou ProfesseurEvaluationController (.store.form()) */
    formulaire: RouteFormDefinition<'post'>;
    /** Présélection (lien « Créer une évaluation » du tableau de bord) */
    valeursInitiales?: {
        enseignement: number | null;
        periode: number | null;
    };
}

const EvaluationForm = ({
    enseignements,
    periodes,
    type_evaluations,
    retourUrl,
    formulaire,
    valeursInitiales,
}: EvaluationFormProps) => {
    // Valeurs suivies pour le récapitulatif ; elles sont envoyées par les champs nommés du <Form>
    const [valeurs, setValeurs] = useState<EvaluationFormValeurs>({
        enseignement_id: valeursInitiales?.enseignement?.toString() ?? '',
        periode_academique_id: valeursInitiales?.periode?.toString() ?? '',
        type: '',
        titre: '',
        date: '',
        coefficient: '1',
        note_maximale: '20',
    });

    const selectedEnseignement = enseignements.find(
        (enseignement) => enseignement.id === Number(valeurs.enseignement_id),
    );

    return (
        <Form
            {...formulaire}
            className="flex flex-col gap-6"
            noValidate
            onSuccess={() => toast.success('Evaluation crée avec succès')}
            onError={(errors) => {
                // Erreur globale du serveur (pas liée à un champ)
                if (errors.formulaire) {
                    toast.error(errors.formulaire);
                }
            }}
        >
            {({ errors, processing, clearErrors }) => {
                // L'erreur d'un champ disparaît dès qu'on le modifie
                const changer = (champ: ChampEvaluation, valeur: string) => {
                    setValeurs((actuelles) => ({
                        ...actuelles,
                        [champ]: valeur,
                    }));
                    clearErrors(champ);
                };

                return (
                    <>
                        <EvaluationEnseignementSection
                            valeurs={valeurs}
                            errors={errors}
                            onChange={changer}
                            enseignements={enseignements}
                        />

                        <EvaluationPeriodeSection
                            valeurs={valeurs}
                            errors={errors}
                            onChange={changer}
                            periodes={periodes}
                        />

                        <EvaluationInformationsSection
                            valeurs={valeurs}
                            errors={errors}
                            onChange={changer}
                            type_evaluations={type_evaluations}
                        />

                        {valeurs.titre && valeurs.enseignement_id && (
                            <EvaluationRecapitulatifSection
                                valeurs={valeurs}
                                selectedEnseignement={selectedEnseignement}
                            />
                        )}

                        <div className="flex items-center justify-end gap-3">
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
                                    ? "Création de l'évaluation…"
                                    : "Créer l'évaluation"}
                            </Button>
                        </div>
                    </>
                );
            }}
        </Form>
    );
};

export default EvaluationForm;
