import { Annee } from '@/types';

// Année telle que renvoyée par la liste de gestion des années (avec son nombre d'inscrits)
export interface AnneeAvecInscrits extends Annee {
    nombre_inscrits: number;
}

// Année à éditer : dates au format 'Y-m-d' pour les champs de type date
export interface AnneeEdition {
    id: number;
    libelle: string;
    date_debut: string;
    date_fin: string;
}

// Erreurs de validation renvoyées par <Form> d'Inertia
export type ErreursFormulaire = Partial<Record<string, string>>;

// Props des pages
export interface AnneeIndexProps {
    annees: { data: AnneeAvecInscrits[] };
    [key: string]: unknown;
}

export interface AnneeEditProps {
    annee: AnneeEdition;
    [key: string]: unknown;
}

export interface AnneeActiveProps {
    anneeActive: Annee | null;
    annees: Annee[];
    [key: string]: unknown;
}
