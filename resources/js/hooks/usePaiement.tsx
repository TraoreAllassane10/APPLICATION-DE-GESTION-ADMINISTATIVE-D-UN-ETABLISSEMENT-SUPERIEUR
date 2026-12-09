import { router } from '@inertiajs/react';

// L'enregistrement d'un paiement passe par le composant <Form> d'Inertia
// (features/paiement/components/ModalPaiement.tsx) : ce hook ne gère que le filtrage.
export default function usePaiement() {
    const rechercheEtFiltrage = (periode: string) => {
        try {
            return router.get(
                `/paiements`,
                {
                    periode: periode,
                    page: 1,
                },
                {
                    preserveState: true,
                    replace: true,
                },
            );
        } catch (error) {
            console.log('Erreur lors de la recherche ou du filtarge : ', error);
        }
    };

    return { rechercheEtFiltrage };
}
