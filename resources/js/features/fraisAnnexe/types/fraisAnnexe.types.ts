// Année proposée dans les formulaires (liste complète, la plus récente d'abord)
export interface AnneeOption {
    id: number;
    libelle: string;
}

// Ligne de frais annexes d'une année (table frais_configurations, type « frais_annexe »)
export interface FraisAnnexe {
    id: number;
    type: string;
    montant: number;
    annee_universitaire_id: number;
    annee: AnneeOption | null;
    created_at: string;
    updated_at: string;
}

// Erreurs de validation renvoyées par <Form> d'Inertia
export type ErreursFormulaire = Partial<Record<string, string>>;

// Props de la page
export interface FraisAnnexeIndexProps {
    frais: FraisAnnexe[];
    annees: AnneeOption[];
    anneeTravailId: number | null;
    [key: string]: unknown;
}
