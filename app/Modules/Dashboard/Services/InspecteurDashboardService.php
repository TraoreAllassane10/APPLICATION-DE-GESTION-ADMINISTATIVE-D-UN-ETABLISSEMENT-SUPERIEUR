<?php

namespace App\Modules\Dashboard\Services;

use App\Models\AnneeUniversitaire;
use App\Models\Bulletin;
use App\Models\Enseignement;
use App\Models\Evaluation;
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
 * - Une note est « saisie » si elle a une valeur (0 compris) ou si l'étudiant est marqué absent.
 * - Les notes attendues d'une évaluation = inscrits de l'année dans les classes de l'enseignement.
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

    // Nombre d'évaluations affichées dans « Dernières évaluations »
    private const NOMBRE_DERNIERES_EVALUATIONS = 5;

    // Nombre d'éléments listés sous chaque alerte « À traiter »
    private const NOMBRE_ELEMENTS_PAR_ALERTE = 5;

    public function getBlocPedagogique(AnneeUniversitaire $annee, ?int $periodeDemandee): array
    {
        $periodes = PeriodeAcademique::where('annee_universitaire_id', $annee->id)
            ->orderBy('date_debut')
            ->get();

        $periode = $this->choisirPeriode($periodes, $periodeDemandee);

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
            $bloc['alertes'][] = $this->alerte(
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

        $bloc['periode'] = $this->decrirePeriode($periode);

        $evaluations = $this->avancementEvaluations($annee->id, $periode->id);
        $bulletins = $this->etatBulletins($annee->id, $periode->id);

        $bloc['indicateurs'] = [
            'evaluations' => [
                'total' => $evaluations->count(),
                'sansNote' => $evaluations->where('saisies', 0)->where('attendues', '>', 0)->count(),
            ],
            'saisie' => $this->tauxSaisie($evaluations),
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
        $bloc['dernieresEvaluations'] = $this->dernieresEvaluations($periode->id, $evaluations);

        return $bloc;
    }

    /**
     * Période demandée si elle appartient à l'année, sinon celle qui contient aujourd'hui,
     * sinon la dernière commencée, sinon la première.
     */
    private function choisirPeriode(Collection $periodes, ?int $periodeDemandee): ?PeriodeAcademique
    {
        if ($periodeDemandee) {
            $demandee = $periodes->firstWhere('id', $periodeDemandee);
            if ($demandee) {
                return $demandee;
            }
        }

        $aujourdhui = Carbon::today();

        $enCours = $periodes->first(fn ($p) => Carbon::parse($p->date_debut)->lte($aujourdhui)
            && Carbon::parse($p->date_fin)->gte($aujourdhui));

        if ($enCours) {
            return $enCours;
        }

        $derniereCommencee = $periodes->filter(fn ($p) => Carbon::parse($p->date_debut)->lte($aujourdhui))->last();

        return $derniereCommencee ?? $periodes->first();
    }

    private function decrirePeriode(PeriodeAcademique $periode): array
    {
        $aujourdhui = Carbon::today();
        $debut = Carbon::parse($periode->date_debut);
        $fin = Carbon::parse($periode->date_fin);

        if ($aujourdhui->lt($debut)) {
            $statut = 'a_venir';
        } elseif ($aujourdhui->gt($fin)) {
            $statut = 'terminee';
        } else {
            $statut = 'en_cours';
        }

        return [
            'id' => $periode->id,
            'libelle' => $periode->libelle,
            'date_debut' => $debut->toDateString(),
            'date_fin' => $fin->toDateString(),
            'statut' => $statut,
            'joursRestants' => $statut === 'en_cours' ? (int) $aujourdhui->diffInDays($fin) : null,
        ];
    }

    /**
     * Pour chaque évaluation de la période : notes attendues et notes saisies.
     *
     * @return Collection<int, array{id:int, attendues:int, saisies:int}>
     */
    private function avancementEvaluations(int $anneeId, int $periodeId): Collection
    {
        $evaluations = Evaluation::withoutEagerLoads()
            ->where('periode_academique_id', $periodeId)
            ->withCount(['notes as notes_saisies' => function ($query) use ($anneeId) {
                $query->where(fn ($q) => $q->whereNotNull('valeur')->orWhere('est_absent', true))
                    ->whereHas('inscription', fn ($q) => $q->where('annee_universitaire_id', $anneeId));
            }])
            ->get(['id', 'enseignement_id']);

        // Inscrits de l'année dans les classes de chaque enseignement (une seule requête)
        $inscritsParEnseignement = DB::table('enseignement_classe')
            ->join('inscription_niveau', 'inscription_niveau.niveau_id', '=', 'enseignement_classe.niveau_id')
            ->join('inscriptions', 'inscriptions.id', '=', 'inscription_niveau.inscription_id')
            ->where('inscriptions.annee_universitaire_id', $anneeId)
            ->whereIn('enseignement_classe.enseignement_id', $evaluations->pluck('enseignement_id')->unique())
            ->groupBy('enseignement_classe.enseignement_id')
            ->selectRaw('enseignement_classe.enseignement_id, COUNT(DISTINCT inscriptions.id) as total')
            ->pluck('total', 'enseignement_id');

        return $evaluations->map(function ($evaluation) use ($inscritsParEnseignement) {
            $attendues = (int) ($inscritsParEnseignement[$evaluation->enseignement_id] ?? 0);

            return [
                'id' => $evaluation->id,
                'attendues' => $attendues,
                // Une note hors des classes de l'enseignement ne doit pas dépasser 100 %
                'saisies' => min((int) $evaluation->notes_saisies, $attendues),
            ];
        });
    }

    /**
     * Pourcentage de notes saisies sur l'ensemble des évaluations (null si aucune note attendue).
     */
    private function tauxSaisie(Collection $evaluations): array
    {
        $attendues = $evaluations->sum('attendues');
        $saisies = $evaluations->sum('saisies');

        return [
            'saisies' => $saisies,
            'attendues' => $attendues,
            'taux' => $attendues > 0 ? (int) floor($saisies / $attendues * 100) : null,
        ];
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
     * Dernières évaluations de la période, avec l'avancement de leur saisie.
     */
    private function dernieresEvaluations(int $periodeId, Collection $avancement): array
    {
        $avancementParId = $avancement->keyBy('id');

        return Evaluation::with(['enseignement.cours', 'enseignement.niveaux', 'enseignement.professeur'])
            ->where('periode_academique_id', $periodeId)
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(self::NOMBRE_DERNIERES_EVALUATIONS)
            ->get()
            ->map(fn ($evaluation) => [
                'id' => $evaluation->id,
                'titre' => $evaluation->titre,
                'type' => $evaluation->type,
                'date' => $evaluation->date?->toDateString(),
                'matiere' => $evaluation->enseignement?->cours?->nom,
                'classes' => $evaluation->enseignement?->niveaux->pluck('nom')->join(', '),
                'professeur' => $evaluation->enseignement?->professeur?->nom_prenom,
                'saisies' => $avancementParId[$evaluation->id]['saisies'] ?? 0,
                'attendues' => $avancementParId[$evaluation->id]['attendues'] ?? 0,
            ])
            ->all();
    }

    /**
     * Actions à faire, dans l'ordre de traitement. Chaque alerte a une clé que le front
     * associe à un lien (Wayfinder), et liste au plus NOMBRE_ELEMENTS_PAR_ALERTE éléments
     * concernés (totalElements donne leur nombre réel, pour « Tout voir »).
     */
    private function alertes(int $anneeId, PeriodeAcademique $periode, Collection $evaluations, array $bulletins, array $classes): array
    {
        $alertes = [];

        // Enseignements de l'année sans évaluation sur la période
        $sansEvaluation = Enseignement::withoutEagerLoads()
            ->where('annee_universitaire_id', $anneeId)
            ->whereDoesntHave('evaluations', fn ($q) => $q->where('periode_academique_id', $periode->id));

        $nombreSansEvaluation = (clone $sansEvaluation)->count();

        if ($nombreSansEvaluation > 0) {
            $elements = $sansEvaluation->with(['cours', 'niveaux', 'professeur'])
                ->orderBy('id')
                ->limit(self::NOMBRE_ELEMENTS_PAR_ALERTE)
                ->get()
                ->map(fn ($enseignement) => [
                    'id' => $enseignement->id,
                    'libelle' => $enseignement->cours?->nom ?? 'Matière inconnue',
                    'detail' => $this->joindre([
                        $enseignement->niveaux->pluck('nom')->join(', '),
                        $enseignement->professeur?->nom_prenom,
                    ]),
                ]);

            $alertes[] = $this->alerte('enseignements_sans_evaluation', $nombreSansEvaluation,
                'enseignement(s) sans évaluation sur la période', $elements, $nombreSansEvaluation);
        }

        // Évaluations dont toutes les notes attendues ne sont pas saisies (les plus anciennes d'abord)
        $incompletes = $evaluations->filter(fn ($e) => $e['saisies'] < $e['attendues'])->keyBy('id');

        if ($incompletes->isNotEmpty()) {
            $elements = Evaluation::withoutEagerLoads()
                ->with(['enseignement.cours', 'enseignement.niveaux'])
                ->whereIn('id', $incompletes->keys())
                ->orderBy('date')
                ->orderBy('id')
                ->limit(self::NOMBRE_ELEMENTS_PAR_ALERTE)
                ->get()
                ->map(fn ($evaluation) => [
                    'id' => $evaluation->id,
                    'libelle' => $evaluation->titre,
                    'detail' => $this->joindre([
                        $evaluation->enseignement?->cours?->nom,
                        $evaluation->enseignement?->niveaux->pluck('nom')->join(', '),
                        $incompletes[$evaluation->id]['saisies'].' / '.$incompletes[$evaluation->id]['attendues'].' notes',
                    ]),
                ]);

            $alertes[] = $this->alerte('notes_incompletes', $incompletes->count(),
                'évaluation(s) avec des notes incomplètes', $elements, $incompletes->count());
        }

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

            $elements = $classesConcernees->take(self::NOMBRE_ELEMENTS_PAR_ALERTE)
                ->map(fn ($c) => [
                    'id' => $c['id'],
                    'libelle' => $c['nom'],
                    'detail' => $c['manquants'].' bulletin(s) non générés',
                ]);

            $alertes[] = $this->alerte('bulletins_non_generes', $nonGeneres,
                'bulletin(s) non générés', $elements, $classesConcernees->count());
        }

        if ($bulletins['nonPublies'] > 0) {
            $classesConcernees = collect($classes)
                ->filter(fn ($c) => $c['bulletins']['brouillons'] + $c['bulletins']['valides'] > 0);

            $elements = $classesConcernees->take(self::NOMBRE_ELEMENTS_PAR_ALERTE)
                ->map(fn ($c) => [
                    'id' => $c['id'],
                    'libelle' => $c['nom'],
                    'detail' => $c['bulletins']['brouillons'].' brouillon(s), '.$c['bulletins']['valides'].' validé(s)',
                ]);

            $alertes[] = $this->alerte('bulletins_non_publies', $bulletins['nonPublies'],
                'bulletin(s) en brouillon ou validés, non publiés', $elements, $classesConcernees->count());
        }

        return $alertes;
    }

    private function alerte(string $cle, int $nombre, string $message, Collection $elements, int $totalElements): array
    {
        return [
            'cle' => $cle,
            'nombre' => $nombre,
            'message' => $message,
            'elements' => $elements->values()->all(),
            'totalElements' => $totalElements,
        ];
    }

    // Assemble les parties non vides d'un détail : « Comptabilité · BTS 1 · 18 / 25 notes »
    private function joindre(array $parties): string
    {
        return collect($parties)->filter()->join(' · ');
    }
}
