<?php

namespace App\Modules\Dashboard\Services;

use App\Models\AnneeUniversitaire;
use App\Models\Enseignement;
use App\Models\PeriodeAcademique;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Tableau de bord du professeur : uniquement ses enseignements de l'année de travail.
 *
 * Lecture seule, sans cache. Les moyennes sont lues dans moyennes.valeur (sur 20),
 * déjà calculées par CalculMoyenneService : aucun recalcul ici.
 */
class ProfesseurDashboardService
{
    // Les appréciations ne sont signalées qu'à l'approche de la fin de la période
    private const JOURS_AVANT_FIN_POUR_APPRECIATIONS = 30;

    public function __construct(private SuiviPedagogiqueService $suivi) {}

    public function getTableau(AnneeUniversitaire $annee, int $professeurId, ?int $periodeDemandee): array
    {
        $periodes = $this->suivi->periodesDeLAnnee($annee->id);
        $periode = $this->suivi->choisirPeriode($periodes, $periodeDemandee);

        $enseignements = Enseignement::withoutEagerLoads()
            ->with(['cours', 'niveaux'])
            ->where('annee_universitaire_id', $annee->id)
            ->where('professeur_id', $professeurId)
            ->get();

        $tableau = [
            'periodes' => $periodes->map(fn ($p) => [
                'id' => $p->id,
                'libelle' => $p->libelle,
            ])->values(),
            'periode' => null,
            'indicateurs' => [
                'cours' => [
                    'matieres' => $enseignements->pluck('cours_id')->unique()->count(),
                    'classes' => $enseignements->pluck('niveaux')->flatten()->pluck('id')->unique()->count(),
                ],
                'evaluations' => null,
                'saisie' => null,
                'resultats' => null,
            ],
            'alertes' => [],
            'classes' => [],
            'dernieresEvaluations' => [],
        ];

        if (! $periode) {
            return $tableau;
        }

        $tableau['periode'] = $this->suivi->decrirePeriode($periode);

        $evaluations = $this->suivi->avancementEvaluations($annee->id, $periode->id, $professeurId);

        $tableau['indicateurs']['evaluations'] = [
            'total' => $evaluations->count(),
            'sansNote' => $evaluations->where('saisies', 0)->where('attendues', '>', 0)->count(),
        ];
        $tableau['indicateurs']['saisie'] = $this->suivi->tauxSaisie($evaluations);
        $tableau['indicateurs']['resultats'] = $this->resultats($annee->id, $periode->id, $enseignements->pluck('id'));

        $tableau['alertes'] = array_values(array_filter([
            $this->suivi->alerteEnseignementsSansEvaluation($annee->id, $periode->id, $professeurId),
            $this->suivi->alerteNotesIncompletes($evaluations),
            $this->alerteAppreciationsManquantes($annee->id, $periode, $enseignements),
        ]));

        $tableau['classes'] = $this->mesClasses($annee->id, $periode->id, $enseignements, $evaluations);

        // Le professeur n'a pas besoin de voir son propre nom dans la liste
        $tableau['dernieresEvaluations'] = array_map(
            fn ($evaluation) => ['professeur' => null] + $evaluation,
            $this->suivi->dernieresEvaluations($periode->id, $evaluations, $professeurId)
        );

        return $tableau;
    }

    /**
     * Moyenne de ses matières sur la période et part des moyennes ≥ 10 (null si aucune moyenne).
     */
    private function resultats(int $anneeId, int $periodeId, Collection $enseignementIds): array
    {
        $moyennes = DB::table('moyennes')
            ->join('inscriptions', 'inscriptions.id', '=', 'moyennes.inscription_id')
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->where('moyennes.periode_academique_id', $periodeId)
            ->whereIn('moyennes.enseignement_id', $enseignementIds)
            ->whereNotNull('moyennes.valeur')
            ->pluck('moyennes.valeur')
            ->map(fn ($valeur) => (float) $valeur);

        if ($moyennes->isEmpty()) {
            return ['moyenne' => null, 'tauxReussite' => null];
        }

        return [
            'moyenne' => round($moyennes->avg(), 2),
            'tauxReussite' => (int) round($moyennes->filter(fn ($v) => $v >= 10)->count() / $moyennes->count() * 100),
        ];
    }

    /**
     * Une ligne par enseignement et par classe : inscrits, évaluations de la période,
     * saisie des notes et statistiques des moyennes.
     */
    private function mesClasses(int $anneeId, int $periodeId, Collection $enseignements, Collection $evaluations): array
    {
        $niveauIds = $enseignements->pluck('niveaux')->flatten()->pluck('id')->unique();

        // Inscrits de l'année par classe
        $inscrits = DB::table('inscription_niveau')
            ->join('inscriptions', 'inscriptions.id', '=', 'inscription_niveau.inscription_id')
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->whereIn('inscription_niveau.niveau_id', $niveauIds)
            ->groupBy('inscription_niveau.niveau_id')
            ->selectRaw('inscription_niveau.niveau_id, COUNT(DISTINCT inscriptions.id) as total')
            ->pluck('total', 'niveau_id');

        // Notes saisies (valeur ou absence) par enseignement et par classe de l'étudiant
        $notesSaisies = DB::table('notes')
            ->join('evaluations', 'evaluations.id', '=', 'notes.evaluation_id')
            ->join('inscription_niveau', 'inscription_niveau.inscription_id', '=', 'notes.inscription_id')
            ->join('inscriptions', 'inscriptions.id', '=', 'notes.inscription_id')
            ->where('evaluations.periode_academique_id', $periodeId)
            ->whereIn('evaluations.enseignement_id', $enseignements->pluck('id'))
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->where(fn ($q) => $q->whereNotNull('notes.valeur')->orWhere('notes.est_absent', true))
            ->groupBy('evaluations.enseignement_id', 'inscription_niveau.niveau_id')
            ->selectRaw('evaluations.enseignement_id, inscription_niveau.niveau_id, COUNT(DISTINCT notes.id) as total')
            ->get()
            ->keyBy(fn ($ligne) => $ligne->enseignement_id.'-'.$ligne->niveau_id);

        // Statistiques des moyennes par enseignement et par classe de l'étudiant
        $statistiques = DB::table('moyennes')
            ->join('inscription_niveau', 'inscription_niveau.inscription_id', '=', 'moyennes.inscription_id')
            ->join('inscriptions', 'inscriptions.id', '=', 'moyennes.inscription_id')
            ->where('moyennes.periode_academique_id', $periodeId)
            ->whereIn('moyennes.enseignement_id', $enseignements->pluck('id'))
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->whereNotNull('moyennes.valeur')
            ->groupBy('moyennes.enseignement_id', 'inscription_niveau.niveau_id')
            ->selectRaw('moyennes.enseignement_id, inscription_niveau.niveau_id,
                AVG(moyennes.valeur) as moyenne, MIN(moyennes.valeur) as minimum, MAX(moyennes.valeur) as maximum,
                SUM(CASE WHEN moyennes.valeur < 10 THEN 1 ELSE 0 END) as sous_dix')
            ->get()
            ->keyBy(fn ($ligne) => $ligne->enseignement_id.'-'.$ligne->niveau_id);

        $evaluationsParEnseignement = $evaluations->countBy('enseignement_id');

        $lignes = [];

        foreach ($enseignements as $enseignement) {
            foreach ($enseignement->niveaux as $niveau) {
                $cle = $enseignement->id.'-'.$niveau->id;
                $nombreInscrits = (int) ($inscrits[$niveau->id] ?? 0);
                $nombreEvaluations = (int) ($evaluationsParEnseignement[$enseignement->id] ?? 0);
                // Chaque évaluation attend une note par inscrit de la classe
                $attendues = $nombreEvaluations * $nombreInscrits;
                $saisies = min((int) ($notesSaisies[$cle]->total ?? 0), $attendues);
                $stat = $statistiques->get($cle);

                $lignes[] = [
                    'enseignementId' => $enseignement->id,
                    'niveauId' => $niveau->id,
                    'matiere' => $enseignement->cours?->nom ?? 'Matière inconnue',
                    'classe' => $niveau->nom,
                    'inscrits' => $nombreInscrits,
                    'evaluations' => $nombreEvaluations,
                    'tauxSaisie' => $attendues > 0 ? (int) floor($saisies / $attendues * 100) : null,
                    'moyenne' => $stat ? round((float) $stat->moyenne, 2) : null,
                    'minimum' => $stat ? round((float) $stat->minimum, 2) : null,
                    'maximum' => $stat ? round((float) $stat->maximum, 2) : null,
                    'sousDix' => $stat ? (int) $stat->sous_dix : 0,
                ];
            }
        }

        // Tri par classe puis par matière
        return collect($lignes)->sortBy([['classe', 'asc'], ['matiere', 'asc']])->values()->all();
    }

    /**
     * Moyennes calculées sans appréciation, hors bulletins publiés (figés), regroupées par enseignement et par classe.
     * Signalées seulement quand la fin de la période approche.
     */
    private function alerteAppreciationsManquantes(int $anneeId, PeriodeAcademique $periode, Collection $enseignements): ?array
    {
        $finProche = Carbon::today()->gte(
            Carbon::parse($periode->date_fin)->subDays(self::JOURS_AVANT_FIN_POUR_APPRECIATIONS)
        );

        if (! $finProche || $enseignements->isEmpty()) {
            return null;
        }

        $aSaisir = DB::table('moyennes')
            ->join('inscriptions', 'inscriptions.id', '=', 'moyennes.inscription_id')
            ->leftJoin('bulletins', function ($join) {
                $join->on('bulletins.inscription_id', '=', 'moyennes.inscription_id')
                    ->on('bulletins.periode_academique_id', '=', 'moyennes.periode_academique_id');
            })
            ->where('moyennes.periode_academique_id', $periode->id)
            ->whereIn('moyennes.enseignement_id', $enseignements->pluck('id'))
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->whereNotNull('moyennes.valeur')
            ->where(fn ($q) => $q->whereNull('moyennes.appreciation')->orWhere('moyennes.appreciation', ''))
            ->where(fn ($q) => $q->whereNull('bulletins.statut')->orWhere('bulletins.statut', '!=', 'PUBLIE'));

        $nombre = (clone $aSaisir)->distinct()->count('moyennes.id');

        if ($nombre === 0) {
            return null;
        }

        // Regroupées par enseignement et par classe : la page Moyennes s'ouvre sur une classe
        $parClasse = $aSaisir
            ->join('inscription_niveau', 'inscription_niveau.inscription_id', '=', 'moyennes.inscription_id')
            ->join('enseignement_classe', function ($join) {
                $join->on('enseignement_classe.niveau_id', '=', 'inscription_niveau.niveau_id')
                    ->on('enseignement_classe.enseignement_id', '=', 'moyennes.enseignement_id');
            })
            ->join('niveaux', 'niveaux.id', '=', 'inscription_niveau.niveau_id')
            ->groupBy('moyennes.enseignement_id', 'inscription_niveau.niveau_id', 'niveaux.nom')
            ->selectRaw('moyennes.enseignement_id, inscription_niveau.niveau_id, niveaux.nom as classe, COUNT(DISTINCT moyennes.id) as total')
            ->orderByDesc('total')
            ->get();

        $enseignementsParId = $enseignements->keyBy('id');

        $elements = $parClasse->take(SuiviPedagogiqueService::NOMBRE_ELEMENTS_PAR_ALERTE)
            ->map(fn ($ligne) => [
                'id' => (int) $ligne->enseignement_id,
                'classeId' => (int) $ligne->niveau_id,
                'libelle' => $enseignementsParId[$ligne->enseignement_id]->cours?->nom ?? 'Matière inconnue',
                'detail' => $this->suivi->joindre([
                    $ligne->classe,
                    $ligne->total.' appréciation(s) à saisir',
                ]),
            ]);

        return $this->suivi->alerte('appreciations_manquantes', $nombre,
            'appréciation(s) à saisir', $elements, $parClasse->count());
    }
}
