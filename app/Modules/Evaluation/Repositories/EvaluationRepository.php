<?php

namespace App\Modules\Evaluation\Repositories;

use App\Models\Evaluation;
use App\Modules\AnneeAcademique\Repositories\AnneeAcademiqueRepository;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;


class EvaluationRepository
{
    public function __construct(
        public AnneeAcademiqueRepository $anneeAcademiqueRepository
    ) {}
    public function all()
    {
        $anneActive = $this->anneeAcademiqueRepository->anneeActive();

        return Evaluation::whereHas("periode_academique", function ($q) use ($anneActive) {
            $q->where('annee_universitaire_id', $anneActive->id);
        })
            ->latest()->get();
    }

    public function paginate(mixed $filtreEnseignement, mixed $filtrePeriode, mixed $filtreSaisie = null)
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        // Uniquement les évaluations de l'année de travail (année de leur période) ;
        // sans année de travail, la liste est vide
        $query = Evaluation::query()->whereHas('periode_academique', function ($q) use ($anneeActive) {
            $q->where('annee_universitaire_id', $anneeActive?->id ?? 0);
        });

        $query->when($filtreEnseignement, function ($q) use ($filtreEnseignement) {
            if ($filtreEnseignement !== "all") {
                $q->where('enseignement_id', $filtreEnseignement);
            }
        });

        $query->when($filtrePeriode, function ($q) use ($filtrePeriode) {
            if ($filtrePeriode !== "all") {
                $q->where('periode_academique_id', $filtrePeriode);
            }
        });

        return $this->avecAvancementSaisie($query, $filtreSaisie)->latest()->paginate(20)->withQueryString();
    }

    /**
     * Ajoute à chaque évaluation notes_attendues et notes_saisies (même règle que le tableau de bord) :
     * - attendues = inscrits, sur l'année de la période, dans les classes de l'enseignement ;
     * - saisies = notes de ces inscrits ayant une valeur (0 compris) ou marquées absent.
     * Avec $filtreSaisie = 'incomplete', ne garde que les évaluations où il manque des notes.
     */
    protected function avecAvancementSaisie(Builder $query, mixed $filtreSaisie): Builder
    {
        $anneeDeLaPeriode = DB::table('periode_academiques')
            ->select('annee_universitaire_id')
            ->whereColumn('periode_academiques.id', 'evaluations.periode_academique_id');

        $attendues = DB::table('enseignement_classe')
            ->join('inscription_niveau', 'inscription_niveau.niveau_id', '=', 'enseignement_classe.niveau_id')
            ->join('inscriptions', 'inscriptions.id', '=', 'inscription_niveau.inscription_id')
            ->whereColumn('enseignement_classe.enseignement_id', 'evaluations.enseignement_id')
            ->where('inscriptions.annee_universitaire_id', '=', $anneeDeLaPeriode)
            ->selectRaw('COUNT(DISTINCT inscriptions.id)');

        $saisies = DB::table('notes')
            ->join('inscriptions', 'inscriptions.id', '=', 'notes.inscription_id')
            ->whereColumn('notes.evaluation_id', 'evaluations.id')
            ->where('inscriptions.annee_universitaire_id', '=', $anneeDeLaPeriode)
            ->where(fn ($q) => $q->whereNotNull('notes.valeur')->orWhere('notes.est_absent', true))
            // Seuls les inscrits des classes de l'enseignement comptent
            ->whereExists(fn ($q) => $q->from('inscription_niveau')
                ->join('enseignement_classe', 'enseignement_classe.niveau_id', '=', 'inscription_niveau.niveau_id')
                ->whereColumn('inscription_niveau.inscription_id', 'notes.inscription_id')
                ->whereColumn('enseignement_classe.enseignement_id', 'evaluations.enseignement_id'))
            ->selectRaw('COUNT(DISTINCT notes.inscription_id)');

        $query->select('evaluations.*')
            ->selectSub($attendues, 'notes_attendues')
            ->selectSub($saisies, 'notes_saisies');

        if ($filtreSaisie !== 'incomplete') {
            return $query;
        }

        // Les colonnes calculées ne sont pas utilisables dans le WHERE : on filtre sur la requête englobée
        return Evaluation::query()
            ->fromSub($query, 'evaluations')
            ->whereColumn('notes_saisies', '<', 'notes_attendues');
    }

    public function find(string $id)
    {
        $anneeActive = $this->anneeAcademiqueRepository->anneeActive();

        return Evaluation::where('id', $id)
            ->with('notes')
            ->with(['enseignement' => function ($q) use ($anneeActive) {
                $q->with(["niveaux" => function ($q) use ($anneeActive) {
                    $q->with(["inscriptions" => function ($q) use ($anneeActive) {
                        $q->where('annee_universitaire_id', $anneeActive->id);
                    }]);
                }]);
            }])
            ->first()
        ;
    }

    // Liste des 5 Dernieres évaluations transmisse par les enseiganants
    public function create(array $data)
    {
        return Evaluation::create($data);
    }

    public function update(Evaluation $evaluation, array $data)
    {
        $evaluation->update([
            "enseignement_id" => $evaluation->enseignement_id,
            "periode_academique_id" => $evaluation->periode_academique_id,
            "titre" => $data['titre'],
            "type" => $data['type'],
            "date" => $data['date'],
            "coefficient" => $data['coefficient'],
            "note_maximale" => $data['note_maximale'],
        ]);

        return $evaluation->getChanges();
    }

    public function delete(Evaluation $evaluation)
    {
        return $evaluation->delete();
    }
}
