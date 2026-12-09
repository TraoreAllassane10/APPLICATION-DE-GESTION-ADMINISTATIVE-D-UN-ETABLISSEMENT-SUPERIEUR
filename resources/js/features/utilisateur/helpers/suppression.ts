import { Utilisateur } from '@/features/utilisateur/types/utilisateur.types';

// Reprend les règles du serveur (UserService::deleteUtilisateur) pour griser le bouton.
// Renvoie null si la suppression est possible, sinon la raison du refus.
export function raisonSuppressionImpossible(
    utilisateur: Utilisateur,
    connecte: { id: number },
): string | null {
    if (utilisateur.id === connecte.id) {
        return 'Vous ne pouvez pas supprimer votre propre compte.';
    }

    if (utilisateur.professeur) {
        return `Compte du professeur ${utilisateur.professeur.nom_prenom} : supprimez d'abord le professeur depuis « Professeurs ».`;
    }

    return null;
}
