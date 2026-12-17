export interface EtudiantNote {
    id: number;
    nom: string;
    /** Classes de l'étudiant parmi celles de l'enseignement (filtre « Classe ») */
    classes?: number[];
    note: number | null;
    absent: boolean;
}

export interface NoteUpdate {
    evaluation_id: number;
    notes: {
        inscription_id: number;
        valeur: number | null;
        est_absent: boolean;
    }[];
}

export interface Note {
    id: number;
    inscription_id: number;
    valeur: number | null;
    est_absent: boolean;
}
