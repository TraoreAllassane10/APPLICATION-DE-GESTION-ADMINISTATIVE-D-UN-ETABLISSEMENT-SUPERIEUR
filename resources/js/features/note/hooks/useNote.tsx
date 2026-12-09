import { router } from '@inertiajs/react';
import axios from 'axios';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { NoteUpdate } from '../types/note.types';

export default function useNote() {
    const [loading, setLoading] = useState<boolean>(false);

    const updateNotes = async (data: NoteUpdate) => {
        try {
            setLoading(true);

            const response = await axios.put(`/notes/update`, data);

            if (response.data.success) {
                toast.success(
                    response.data.message ?? 'Notes enregistrées avec succès !',
                );
            }
            else {
                toast.error(
                    response.data.message ?? 'L\'enregistrement des notes a échoué !',
                );
            }
        } catch (error) {
            // 422 (note hors barème, étudiant non inscrit…) ou 403 : afficher le message du serveur
            if (axios.isAxiosError(error) && error.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error('Erreur survenue au niveau du serveur');
            }
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    return { updateNotes, loading };
}
