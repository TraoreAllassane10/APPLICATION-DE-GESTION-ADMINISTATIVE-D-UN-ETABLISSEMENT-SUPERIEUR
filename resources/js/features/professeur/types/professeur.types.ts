import { Enseignement } from '@/features/enseignement/types/enseignement.types';

export interface Professeur {
    id: number;
    matricule: string;
    nom_prenom: string;
    sexe: string;
    date_naissance: string;
    pays: string;
    specialite: string;
    email: string;
    telephone: string;
    diplome: string;
    grade: number;
    statut: number;
    annee_prise_fonction: number;
    formation_continue: number;
    nombre_heure_cours_prevue: number;
    nombre_heure_cours_realise: number;
    annee_academiques: any;
    enseignements: Enseignement[];
}

// Informations sur la fonction pour une année (pivot annee_professeurs)
export interface InformationsFonction {
    diplome: string;
    grade: number;
    statut: number;
    annee_prise_fonction: number;
    formation_continue: number | null;
    nombre_heure_cours_prevue: number | null;
    nombre_heure_cours_realise: number | null;
}

// Erreurs de validation renvoyées par <Form> d'Inertia
export type ErreursFormulaire = Partial<Record<string, string>>;
