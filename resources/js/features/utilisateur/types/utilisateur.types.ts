import { Role } from '@/types';

export interface Utilisateur {
    id: number;
    name: string;
    email: string;
    roles?: Role[];
    // Professeur lié au compte (null si aucun)
    professeur?: { id: number; user_id: number; nom_prenom: string } | null;
}
