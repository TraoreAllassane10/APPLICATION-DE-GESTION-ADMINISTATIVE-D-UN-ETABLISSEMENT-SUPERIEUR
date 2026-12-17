export interface StatFinanciere {
    totalAttendu: number;
    totalPaye: number;
    resteAPayer: number;
    tauxRecouvrement: number;
}

export interface StatGlobales {
    totalEtudiants: number;
    totalInscriptions: number;
    totalEnseignants: number;
    totalFilieres: number;
    anneeEnCours: string;
    totalClasses: number;
}

export interface RepartitionNiveau {
    niveau: string;
    inscrits: number;
    couleur: string;
}
// Bloc pédagogique (Inspecteur pédagogique et Administrateur)
export type StatutPeriode = 'en_cours' | 'terminee' | 'a_venir';

export type CleAlertePedagogique =
    | 'periodes_manquantes'
    | 'enseignements_sans_evaluation'
    | 'notes_incompletes'
    | 'bulletins_non_generes'
    | 'bulletins_non_publies'
    | 'appreciations_manquantes';

export interface PeriodeDashboard {
    id: number;
    libelle: string;
    date_debut: string;
    date_fin: string;
    statut: StatutPeriode;
    joursRestants: number | null;
}

export interface IndicateursPedagogiques {
    evaluations: { total: number; sansNote: number };
    saisie: { saisies: number; attendues: number; taux: number | null };
    resultats: { moyenneGenerale: number | null; tauxReussite: number | null };
    bulletins: { publies: number; attendus: number };
}

// Élément concerné par une alerte : une évaluation, un enseignement ou une classe selon la clé
export interface ElementAlerte {
    id: number;
    libelle: string;
    detail: string;
    /** Appréciations à saisir : classe concernée, pour ouvrir la page Moyennes déjà filtrée */
    classeId?: number;
}

export interface AlertePedagogique {
    cle: CleAlertePedagogique;
    nombre: number;
    message: string;
    /** Au plus 5 éléments ; totalElements donne leur nombre réel */
    elements: ElementAlerte[];
    totalElements: number;
}

export interface AvancementClasse {
    id: number;
    nom: string;
    inscrits: number;
    enseignements: number;
    evaluations: number;
    tauxSaisie: number | null;
    moyenne: number | null;
    bulletins: { brouillons: number; valides: number; publies: number };
}

export interface RepartitionMention {
    mention: string;
    total: number;
}

export interface DerniereEvaluation {
    id: number;
    titre: string;
    type: string;
    date: string | null;
    matiere: string | null;
    classes: string;
    professeur: string | null;
    saisies: number;
    attendues: number;
}

export interface BlocPedagogique {
    periodes: { id: number; libelle: string }[];
    periode: PeriodeDashboard | null;
    indicateurs: IndicateursPedagogiques | null;
    alertes: AlertePedagogique[];
    classes: AvancementClasse[];
    mentions: RepartitionMention[];
    dernieresEvaluations: DerniereEvaluation[];
}

// Tableau de bord du professeur : uniquement ses enseignements de l'année
export interface IndicateursProfesseur {
    cours: { matieres: number; classes: number };
    evaluations: { total: number; sansNote: number } | null;
    saisie: { saisies: number; attendues: number; taux: number | null } | null;
    resultats: { moyenne: number | null; tauxReussite: number | null } | null;
}

// Une ligne par enseignement et par classe
export interface ClasseProfesseur {
    enseignementId: number;
    niveauId: number;
    matiere: string;
    classe: string;
    inscrits: number;
    evaluations: number;
    tauxSaisie: number | null;
    moyenne: number | null;
    minimum: number | null;
    maximum: number | null;
    sousDix: number;
}

export interface TableauProfesseur {
    periodes: { id: number; libelle: string }[];
    periode: PeriodeDashboard | null;
    indicateurs: IndicateursProfesseur;
    alertes: AlertePedagogique[];
    classes: ClasseProfesseur[];
    dernieresEvaluations: DerniereEvaluation[];
}
