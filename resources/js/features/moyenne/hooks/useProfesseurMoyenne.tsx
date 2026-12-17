import axios from 'axios';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function useProfesseurMoyenne() {
    const [loading, setLoading] = useState<boolean>(false);
    // Enregistrement d'une appréciation : distinct de loading pour ne pas masquer le tableau
    const [enregistrement, setEnregistrement] = useState<boolean>(false);

    const getMoyennes = async (
        classeId: number,
        enseignementId: number,
        periodeId: number,
    ) => {
        try {
            setLoading(true);

            const response = await axios.get(
                `/professeur/moyennes/search?classeId=${classeId}&enseignementId=${enseignementId}&periodeId=${periodeId}`,
            );

            return response.data;
        } catch (error) {
            console.log(
                'Erreur survenue lors de la recuperation des moyennes : ',
                error,
            );

            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data.message);
            }
        } finally {
            setLoading(false);
        }
    };

    // Enregistre une appréciation sans recharger la page : renvoie true si elle est enregistrée,
    // pour que la page mette à jour sa liste (sinon l'ancienne valeur restait affichée)
    const udpateAppreciation = async (
        moyenneId: number,
        appreciation: string,
    ): Promise<boolean> => {
        try {
            setEnregistrement(true);

            const response = await axios.post(
                `/professeur/moyennes/${moyenneId}/update-appreciation`,
                { appreciation },
            );

            if (response.data.success) {
                toast.success('Appréciation mise à jour avec succès !');
                return true;
            }
        } catch (error) {
            console.log(
                "Erreur survenue lors de la mise à jour d'une appréciation : ",
                error,
            );

            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data.message);
            }
        } finally {
            setEnregistrement(false);
        }

        return false;
    };

    return { getMoyennes, udpateAppreciation, loading, enregistrement };
}
