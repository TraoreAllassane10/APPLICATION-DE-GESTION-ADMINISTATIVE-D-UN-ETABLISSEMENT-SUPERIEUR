<?php

namespace App\Modules\Dashboard\Services;

use App\Models\AnneeUniversitaire;
use App\Models\Bulletin;
use App\Models\Inscription;
use App\Models\Niveau;
use App\Models\PeriodeAcademique;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Indicateurs du bloc pédagogique du tableau de bord (Inspecteur pédagogique et Administrateur).
 *
 * Lecture seule : ne recalcule ni moyenne ni rang, n'écrit jamais en base, sans cache.
 * Les calculs communs avec le tableau de bord du professeur sont dans SuiviPedagogiqueService.
 * - Moyenne générale et taux de réussite : lus dans bulletins.moyenne_generale (décision du propriétaire).
 */
class InspecteurDashboardService
{
    // Système BTS : deux périodes (semestres) par année
    private const NOMBRE_PERIODES_ATTENDU = 2;

    // Les alertes de bulletins ne s'affichent qu'à l'approche de la fin de la période
    private const JOURS_AVANT_FIN_POUR_BULLETINS = 30;

    // Ordre d'affichage des mentions enregistrées par BulletinService::determinerMention
    private const ORDRE_MENTIONS = ['Très Bien', 'Bien', 'Assez Bien', 'Passable', 'Insuffisant', 'Médiocre', 'Non évalué'];

    public function __construct(private SuiviPedagogiqueService $suivi) {}

    public function getBlocPedagogique(AnneeUniversitaire $annee, ?int $periodeDemandee): array
    {
        $periodes = $this->suivi->periodesDeLAnnee($annee->id);

        $periode = $this->suivi->choisirPeriode($periodes, $periodeDemandee);

        $bloc = [
            'periodes' => $periodes->map(fn ($p) => [
                'id' => $p->id,
                'libelle' => $p->libelle,
            ])->values(),
            'periode' => null,
            'indicateurs' => null,
            'alertes' => [],
            'classes' => [],
            'mentions' => [],
            'dernieresEvaluations' => [],
        ];

        if ($periodes->count() < self::NOMBRE_PERIODES_ATTENDU) {
            // Rien à lister : le lien mène directement aux périodes
            $bloc['alertes'][] = $this->suivi->alerte(
                'periodes_manquantes',
                self::NOMBRE_PERIODES_ATTENDU - $periodes->count(),
                'période(s) à définir pour cette année ('.self::NOMBRE_PERIODES_ATTENDU.' semestres attendus)',
                collect(),
                0
            );
        }

        if (! $periode) {
            return $bloc;
        }

        $bloc['periode'] = $this->suivi->decrirePeriode($periode);

        $evaluations = $this->suivi->avancementEvaluations($annee->id, $periode->id);
        $bulletins = $this->etatBulletins($annee->id, $periode->id);

        $bloc['indicateurs'] = [
            'evaluations' => [
                'total' => $evaluations->count(),
                'sansNote' => $evaluations->where('saisies', 0)->where('attendues', '>', 0)->count(),
            ],
            'saisie' => $this->suivi->tauxSaisie($evaluations),
            'resultats' => [
                'moyenneGenerale' => $bulletins['moyenneGenerale'],
                'tauxReussite' => $bulletins['tauxReussite'],
            ],
            'bulletins' => [
                'publies' => $bulletins['publies'],
                'attendus' => $bulletins['inscrits'],
            ],
        ];

        $bloc['classes'] = $this->avancementParClasse($annee->id, $periode->id);

        $bloc['alertes'] = array_merge(
            $bloc['alertes'],
            $this->alertes($annee->id, $periode, $evaluations, $bulletins, $bloc['classes'])
        );

        $bloc['mentions'] = $this->repartitionMentions($annee->id, $periode->id);
        $bloc['dernieresEvaluations'] = $this->suivi->dernieresEvaluations($periode->id, $evaluations);

        return $bloc;
    }

    private function etatBulletins(int $anneeId, int $periodeId): array
    {
        $inscrits = Inscription::where('annee_universitaire_id', $anneeId)->count();

        $bulletins = Bulletin::withoutEagerLoads()
            ->where('periode_academique_id', $periodeId)
            ->whereHas('inscription', fn ($q) => $q->where('annee_universitaire_id', $anneeId))
            ->get(['id', 'statut', 'moyenne_generale']);

        $avecMoyenne = $bulletins->whereNotNull('moyenne_generale');

        return [
            'inscrits' => $inscrits,
            'generes' => $bulletins->count(),
            'publies' => $bulletins->where('statut', 'PUBLIE')->count(),
            'nonPublies' => $bulletins->whereIn('statut', ['BROUILLON', 'VALIDE'])->count(),
            'moyenneGenerale' => $avecMoyenne->isNotEmpty()
                ? round((float) $avecMoyenne->avg('moyenne_generale'), 2)
                : null,
            'tauxReussite' => $avecMoyenne->isNotEmpty()
                ? (int) round($avecMoyenne->filter(fn ($b) => (float) $b->moyenne_generale >= 10)->count() / $avecMoyenne->count() * 100)
                : null,
        ];
    }

    /**
     * Une ligne par classe ayant des inscrits ou des enseignements sur l'année :
     * inscrits, enseignements, évaluations de la période, saisie des notes, moyenne et bulletins.
     */
    private function avancementParClasse(int $anneeId, int $periodeId): array
    {
        // Inscrits de l'année par classe
        $inscrits = DB::table('inscription_niveau')
            ->join('inscriptions', 'inscriptions.id', '=', 'inscription_niveau.inscription_id')
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->groupBy('inscription_niveau.niveau_id')
            ->selectRaw('inscription_niveau.niveau_id, COUNT(DISTINCT inscriptions.id) as total')
            ->pluck('total', 'niveau_id');

        // Enseignements de l'année par classe
        $enseignements = DB::table('enseignement_classe')
            ->join('enseignements', 'enseignements.id', '=', 'enseignement_classe.enseignement_id')
            ->where('enseignements.annee_universitaire_id', $anneeId)
            ->groupBy('enseignement_classe.niveau_id')
            ->selectRaw('enseignement_classe.niveau_id, COUNT(DISTINCT enseignements.id) as total')
            ->pluck('total', 'niveau_id');

        // Évaluations de la période par classe
        $evaluations = DB::table('evaluations')
            ->join('enseignement_classe', 'enseignement_classe.enseignement_id', '=', 'evaluations.enseignement_id')
            ->where('evaluations.periode_academique_id', $periodeId)
            ->groupBy('enseignement_classe.niveau_id')
            ->selectRaw('enseignement_classe.niveau_id, COUNT(DISTINCT evaluations.id) as total')
            ->pluck('total', 'niveau_id');

        // Notes saisies (valeur ou absence) par les inscrits de la classe, sur les évaluations de la classe
        $notesSaisies = DB::table('notes')
            ->join('evaluations', 'evaluations.id', '=', 'notes.evaluation_id')
            ->join('enseignement_classe', 'enseignement_classe.enseignement_id', '=', 'evaluations.enseignement_id')
            ->join('inscription_niveau', function ($join) {
                $join->on('inscription_niveau.inscription_id', '=', 'notes.inscription_id')
                    ->on('inscription_niveau.niveau_id', '=', 'enseignement_classe.niveau_id');
            })
            ->join('inscriptions', 'inscriptions.id', '=', 'notes.inscription_id')
            ->where('evaluations.periode_academique_id', $periodeId)
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->where(fn ($q) => $q->whereNotNull('notes.valeur')->orWhere('notes.est_absent', true))
            ->groupBy('enseignement_classe.niveau_id')
            ->selectRaw('enseignement_classe.niveau_id, COUNT(DISTINCT notes.id) as total')
            ->pluck('total', 'niveau_id');

        // Bulletins de la période par classe (statuts et moyenne)
        $bulletins = DB::table('bulletins')
            ->join('inscription_niveau', 'inscription_niveau.inscription_id', '=', 'bulletins.inscription_id')
            ->join('inscriptions', 'inscriptions.id', '=', 'bulletins.inscription_id')
            ->where('bulletins.periode_academique_id', $periodeId)
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->groupBy('inscription_niveau.niveau_id')
            ->selectRaw("inscription_niveau.niveau_id,
                SUM(CASE WHEN bulletins.statut = 'BROUILLON' THEN 1 ELSE 0 END) as brouillons,
                SUM(CASE WHEN bulletins.statut = 'VALIDE' THEN 1 ELSE 0 END) as valides,
                SUM(CASE WHEN bulletins.statut = 'PUBLIE' THEN 1 ELSE 0 END) as publies,
                AVG(bulletins.moyenne_generale) as moyenne")
            ->get()
            ->keyBy('niveau_id');

        $niveauIds = $inscrits->keys()->merge($enseignements->keys())->unique();

        return Niveau::withoutEagerLoads()
            ->whereIn('id', $niveauIds)
            ->orderBy('nom')
            ->get(['id', 'nom'])
            ->map(function ($niveau) use ($inscrits, $enseignements, $evaluations, $notesSaisies, $bulletins) {
                $nombreInscrits = (int) ($inscrits[$niveau->id] ?? 0);
                $nombreEvaluations = (int) ($evaluations[$niveau->id] ?? 0);
                // Chaque évaluation de la classe attend une note par inscrit de la classe
                $attendues = $nombreEvaluations * $nombreInscrits;
                $saisies = min((int) ($notesSaisies[$niveau->id] ?? 0), $attendues);
                $bulletin = $bulletins->get($niveau->id);

                return [
                    'id' => $niveau->id,
                    'nom' => $niveau->nom,
                    'inscrits' => $nombreInscrits,
                    'enseignements' => (int) ($enseignements[$niveau->id] ?? 0),
                    'evaluations' => $nombreEvaluations,
                    'tauxSaisie' => $attendues > 0 ? (int) floor($saisies / $attendues * 100) : null,
                    'moyenne' => $bulletin && $bulletin->moyenne !== null ? round((float) $bulletin->moyenne, 2) : null,
                    'bulletins' => [
                        'brouillons' => (int) ($bulletin->brouillons ?? 0),
                        'valides' => (int) ($bulletin->valides ?? 0),
                        'publies' => (int) ($bulletin->publies ?? 0),
                    ],
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Nombre de bulletins de la période par mention (mention enregistrée dans le bulletin).
     */
    private function repartitionMentions(int $anneeId, int $periodeId): array
    {
        $parMention = Bulletin::withoutEagerLoads()
            ->where('periode_academique_id', $periodeId)
            ->whereHas('inscription', fn ($q) => $q->where('annee_universitaire_id', $anneeId))
            // Bulletin sans mention = « Non évalué » (même libellé que determinerMention)
            ->selectRaw("COALESCE(mention, 'Non évalué') as libelle, COUNT(*) as total")
            ->groupBy('libelle')
            ->pluck('total', 'libelle');

        if ($parMention->isEmpty()) {
            return [];
        }

        // Mentions connues dans l'ordre, puis une mention inattendue éventuelle à la fin
        $mentions = collect(self::ORDRE_MENTIONS)
            ->merge($parMention->keys()->diff(self::ORDRE_MENTIONS));

        return $mentions->map(fn ($mention) => [
            'mention' => $mention,
            'total' => (int) ($parMention[$mention] ?? 0),
        ])->values()->all();
    }

    /**
     * Actions à faire, dans l'ordre de traitement. Chaque alerte a une clé que le front
     * associe à un lien (Wayfinder), et liste au plus NOMBRE_ELEMENTS_PAR_ALERTE éléments
     * concernés (totalElements donne leur nombre réel, pour « Tout voir »).
     */
    private function alertes(int $anneeId, PeriodeAcademique $periode, Collection $evaluations, array $bulletins, array $classes): array
    {
        // Enseignements sans évaluation, puis évaluations aux notes incomplètes
        $alertes = array_values(array_filter([
            $this->suivi->alerteEnseignementsSansEvaluation($anneeId, $periode->id),
            $this->suivi->alerteNotesIncompletes($evaluations),
        ]));

        // Bulletins : seulement quand la fin de la période approche (sinon alerte sans intérêt)
        $finProche = Carbon::today()->gte(
            Carbon::parse($periode->date_fin)->subDays(self::JOURS_AVANT_FIN_POUR_BULLETINS)
        );

        if (! $finProche) {
            return $alertes;
        }

        // Regroupés par classe : la génération et la publication se font classe par classe
        $nonGeneres = max($bulletins['inscrits'] - $bulletins['generes'], 0);

        if ($nonGeneres > 0) {
            $classesConcernees = collect($classes)
                ->map(fn ($c) => $c + ['manquants' => max($c['inscrits'] - array_sum($c['bulletins']), 0)])
                ->where('manquants', '>', 0)
                ->sortByDesc('manquants');

            $elements = $classesConcernees->take(SuiviPedagogiqueService::NOMBRE_ELEMENTS_PAR_ALERTE)
                ->map(fn ($c) => [
                    'id' => $c['id'],
                    'libelle' => $c['nom'],
                    'detail' => $c['manquants'].' bulletin(s) non générés',
                ]);

            $alertes[] = $this->suivi->alerte('bulletins_non_generes', $nonGeneres,
                'bulletin(s) non générés', $elements, $classesConcernees->count());
        }

        if ($bulletins['nonPublies'] > 0) {
            $classesConcernees = collect($classes)
                ->filter(fn ($c) => $c['bulletins']['brouillons'] + $c['bulletins']['valides'] > 0);

            $elements = $classesConcernees->take(SuiviPedagogiqueService::NOMBRE_ELEMENTS_PAR_ALERTE)
                ->map(fn ($c) => [
                    'id' => $c['id'],
                    'libelle' => $c['nom'],
                    'detail' => $c['bulletins']['brouillons'].' brouillon(s), '.$c['bulletins']['valides'].' validé(s)',
                ]);

            $alertes[] = $this->suivi->alerte('bulletins_non_publies', $bulletins['nonPublies'],
                'bulletin(s) en brouillon ou validés, non publiés', $elements, $classesConcernees->count());
        }

        return $alertes;
    }
}
