import { Enseignement } from '@/features/enseignement/types/enseignement.types';
import { Note } from '@/features/note/types/note.types';
import { Periode } from '@/types';

export interface Evaluation {
    id: number;
    enseignement_id: number;
    periode_academique_id: number;
    type: string;
    titre: string;
    date: string;
    coefficient: number;
    note_maximale: number;
    est_transmise: boolean;
    /** Calculés par la liste des évaluations (EvaluationRepository::avecAvancementSaisie) */
    notes_saisies?: number;
    notes_attendues?: number;

    enseignement: Enseignement;
    periode_academique: Periode;
    notes: Note[];
}

// Valeurs du formulaire de création (<Form> d'Inertia) : noms identiques aux champs attendus par le serveur
export interface EvaluationFormValeurs {
    enseignement_id: string;
    periode_academique_id: string;
    type: string;
    titre: string;
    date: string;
    coefficient: string;
    note_maximale: string;
}

export type ChampEvaluation = keyof EvaluationFormValeurs;

// Props communes des sections du formulaire de création
export interface SectionEvaluationProps {
    valeurs: EvaluationFormValeurs;
    errors: Partial<Record<string, string>>;
    onChange: (champ: ChampEvaluation, valeur: string) => void;
}

// Valeurs du formulaire de modification : l'enseignement et la période ne sont pas modifiables
export type EvaluationEditValeurs = Omit<
    EvaluationFormValeurs,
    'enseignement_id' | 'periode_academique_id'
>;

export type ChampEvaluationEdit = keyof EvaluationEditValeurs;
