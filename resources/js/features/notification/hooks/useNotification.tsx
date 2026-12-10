import {
    clear,
    deleteMethod,
    dernieres,
    marquerNotificationCommeLue,
    marquerTouteNotificationCommeLue,
} from '@/routes/notifications';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { EtudiantCreeNotification } from '../types/notification.types';

// Événement navigateur : prévient le layout (cloche, badge du menu) qu'il doit se recharger
export const EVENEMENT_NOTIFICATIONS_MAJ = 'notifications:maj';

const signalerMiseAJour = () =>
    window.dispatchEvent(new Event(EVENEMENT_NOTIFICATIONS_MAJ));

export default function useNotification() {
    const [derniereNotifications, setDernieresNotifications] = useState<
        EtudiantCreeNotification[]
    >([]);
    const [loading, setLoading] = useState<boolean>(false);
    // Identifiant de la notification en cours de traitement (une seule carte à la fois)
    const [enCours, setEnCours] = useState<string | null>(null);

    const getDernieresNotifications = useCallback(async () => {
        try {
            const response = await axios.get(dernieres().url);
            if (response.data.success) {
                setDernieresNotifications(response.data.data);
            }
        } catch (error) {
            console.error(
                'Erreur lors de la récupération des dernières notifications',
                error,
            );
        }
    }, []);

    // Exécute une action, recharge la page et prévient le layout
    const executer = async (
        action: () => Promise<{
            data: { success?: boolean; message?: string };
        }>,
        messageErreur: string,
        id: string | null = null,
    ) => {
        setLoading(true);
        setEnCours(id);
        try {
            const response = await action();
            if (response.data.success) {
                if (response.data.message) toast.success(response.data.message);
                signalerMiseAJour();
                router.reload();
            }
        } catch (error) {
            console.error(messageErreur, error);
            toast.error(messageErreur);
        } finally {
            setLoading(false);
            setEnCours(null);
        }
    };

    const marquerCommeLue = (id: string) =>
        executer(
            () => axios.put(marquerNotificationCommeLue(id).url),
            'Impossible de marquer la notification comme lue.',
            id,
        );

    const marquerToutCommeLue = () =>
        executer(
            () => axios.put(marquerTouteNotificationCommeLue().url),
            'Impossible de marquer les notifications comme lues.',
        );

    const deleteNotification = (id: string) =>
        executer(
            () => axios.delete(deleteMethod(id).url),
            'Impossible de supprimer la notification.',
            id,
        );

    const clearNotification = () =>
        executer(
            () => axios.delete(clear().url),
            'Impossible de vider les notifications.',
        );

    return {
        getDernieresNotifications,
        derniereNotifications,
        marquerCommeLue,
        marquerToutCommeLue,
        deleteNotification,
        clearNotification,
        loading,
        enCours,
    };
}
