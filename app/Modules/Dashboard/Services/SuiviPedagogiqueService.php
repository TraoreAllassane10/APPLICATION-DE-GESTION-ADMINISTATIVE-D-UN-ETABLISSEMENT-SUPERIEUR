<?php

namespace App\Modules\Dashboard\Services;

use App\Models\Enseignement;
use App\Models\Evaluation;
use App\Models\PeriodeAcademique;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Calculs communs aux tableaux de bord pédagogiques (inspecteur/administrateur et professeur).
 *
 * Lecture seule, sans cache. Quand $professeurId est donné, seuls les enseignements
 * de ce professeur sont pris en compte ; sinon, tous ceux de l'année.
 * - Une note est « saisie » si elle a une valeur (0 compris) ou si l'étudiant est marqué absent.
 * - Les notes attendues d'une évaluation = inscrits de l'année dans les classes de l'enseignement.
 */
class SuiviPedagogiqueService
{
    // Nombre d'évaluations affichées dans « Dernières évaluations »
    public const NOMBRE_DERNIERES_EVALUATIONS = 5;

    // Nombre d'éléments listés sous chaque alerte
    public const NOMBRE_ELEMENTS_PAR_ALERTE = 5;

    public function periodesDeLAnnee(int $anneeId): Collection
    {
        return PeriodeAcademique::where('annee_universitaire_id', $anneeId)
            ->orderBy('date_debut')
            ->get();
    }

    /**
     * Période demandée si elle appartient à l'année, sinon celle qui contient aujourd'hui,
     * sinon la dernière commencée, sinon la première.
     */
    public function choisirPeriode(Collection $periodes, ?int $periodeDemandee): ?PeriodeAcademique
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

    public function decrirePeriode(PeriodeAcademique $periode): array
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
    public function avancementEvaluations(int $anneeId, int $periodeId, ?int $professeurId = null): Collection
    {
        $evaluations = Evaluation::withoutEagerLoads()
            ->where('periode_academique_id', $periodeId)
            ->when($professeurId, fn ($q) => $q->whereHas(
                'enseignement',
                fn ($q) => $q->where('professeur_id', $professeurId)
            ))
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
                'enseignement_id' => (int) $evaluation->enseignement_id,
                'attendues' => $attendues,
                // Une note hors des classes de l'enseignement ne doit pas dépasser 100 %
                'saisies' => min((int) $evaluation->notes_saisies, $attendues),
            ];
        });
    }

    /**
     * Pourcentage de notes saisies sur l'ensemble des évaluations (null si aucune note attendue).
     */
    public function tauxSaisie(Collection $evaluations): array
    {
        $attendues = $evaluations->sum('attendues');
        $saisies = $evaluations->sum('saisies');

        return [
            'saisies' => $saisies,
            'attendues' => $attendues,
            'taux' => $attendues > 0 ? (int) floor($saisies / $attendues * 100) : null,
        ];
    }

    /**
     * Dernières évaluations de la période, avec l'avancement de leur saisie.
     */
    public function dernieresEvaluations(int $periodeId, Collection $avancement, ?int $professeurId = null): array
    {
        $avancementParId = $avancement->keyBy('id');

        return Evaluation::with(['enseignement.cours', 'enseignement.niveaux', 'enseignement.professeur'])
            ->where('periode_academique_id', $periodeId)
            ->when($professeurId, fn ($q) => $q->whereHas(
                'enseignement',
                fn ($q) => $q->where('professeur_id', $professeurId)
            ))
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
     * Alerte « enseignements sans évaluation sur la période » (null s'il n'y en a pas).
     */
    public function alerteEnseignementsSansEvaluation(int $anneeId, int $periodeId, ?int $professeurId = null): ?array
    {
        $sansEvaluation = Enseignement::withoutEagerLoads()
            ->where('annee_universitaire_id', $anneeId)
            ->when($professeurId, fn ($q) => $q->where('professeur_id', $professeurId))
            ->whereDoesntHave('evaluations', fn ($q) => $q->where('periode_academique_id', $periodeId));

        $nombre = (clone $sansEvaluation)->count();

        if ($nombre === 0) {
            return null;
        }

        $elements = $sansEvaluation->with(['cours', 'niveaux', 'professeur'])
            ->orderBy('id')
            ->limit(self::NOMBRE_ELEMENTS_PAR_ALERTE)
            ->get()
            ->map(fn ($enseignement) => [
                'id' => $enseignement->id,
                'libelle' => $enseignement->cours?->nom ?? 'Matière inconnue',
                'detail' => $this->joindre([
                    $enseignement->niveaux->pluck('nom')->join(', '),
                    // Le professeur n'a pas besoin de voir son propre nom
                    $professeurId ? null : $enseignement->professeur?->nom_prenom,
                ]),
            ]);

        return $this->alerte('enseignements_sans_evaluation', $nombre,
            'enseignement(s) sans évaluation sur la période', $elements, $nombre);
    }

    /**
     * Alerte « évaluations aux notes incomplètes », les plus anciennes d'abord (null s'il n'y en a pas).
     */
    public function alerteNotesIncompletes(Collection $avancement): ?array
    {
        $incompletes = $avancement->filter(fn ($e) => $e['saisies'] < $e['attendues'])->keyBy('id');

        if ($incompletes->isEmpty()) {
            return null;
        }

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

        return $this->alerte('notes_incompletes', $incompletes->count(),
            'évaluation(s) avec des notes incomplètes', $elements, $incompletes->count());
    }

    public function alerte(string $cle, int $nombre, string $message, Collection $elements, int $totalElements): array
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
    public function joindre(array $parties): string
    {
        return collect($parties)->filter()->join(' · ');
    }
}
