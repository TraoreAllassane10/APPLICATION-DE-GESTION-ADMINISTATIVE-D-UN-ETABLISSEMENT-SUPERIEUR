import { router } from '@inertiajs/react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function useEvaluationProfesseur() {
    const filterEvaluation = (
        filtreEnseignement: string,
        filtrePeriode: string,
        filtreSaisie: string,
    ) => {
        try {
            return router.get(
                `/professeur/evaluations`,
                {
                    enseignement: filtreEnseignement,
                    periode: filtrePeriode,
                    saisie: filtreSaisie,
                    page: 1,
                },
                {
                    preserveState: true,
                    replace: true,
                },
            );
        } catch (error) {
            console.log('Erreur lors du filtarge : ', error);
        }
    };

    const deleteEvaluation = async (id: number) => {
        try {
            await axios
                .delete(`/professeur/evaluations/${id}/delete`)
                .then((response) => {
                    if (response.data.success) {
                        toast.success(
                            response.data.message ?? 'Evaluation supprimée !',
                        );
                        router.reload();
                    }
                })
                .catch((error) => {
                    toast.error(
                        "Erreur survenue lors de la suppression de l'évaluation",
                    );
                    console.log(error);
                });
        } catch (error) {
            toast.error('Erreur survenue au niveau du serveur');
            console.log(error);
        }
    };

    return {
        deleteEvaluation,
        filterEvaluation,
    };
}
