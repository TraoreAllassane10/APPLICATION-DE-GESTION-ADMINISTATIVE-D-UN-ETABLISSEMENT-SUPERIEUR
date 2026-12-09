<?php

namespace App\Modules\Evaluation\Services;

use App\Models\Evaluation;
use App\Modules\Evaluation\Repositories\EvaluationRepository;
use App\Modules\Moyenne\Services\CalculMoyenneService;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class EvaluationService
{
    public function __construct(
        public EvaluationRepository $evaluationRepository,
        protected CalculMoyenneService $calculMoyenneService
    ) {}

    public function getEvaluationsPaginate(mixed $filtreEnseignement, mixed $filtrePeriode) {
        return $this->evaluationRepository->paginate($filtreEnseignement, $filtrePeriode);
    }

    public function getEvaluations() {
        return $this->evaluationRepository->all();
    }

    public function getEvaluation(string $id) {
        return $this->evaluationRepository->find($id);
    }

    public function getLastEvaluations() {
        return $this->evaluationRepository->lastEvaluations();
    }

    public function createEvaluation(array $data)
    {
        return $this->evaluationRepository->create($data);
    }

    /**
     * Modifie une évaluation.
     * - Si le coefficient change, notes.valeur (note × coefficient) est recalculé.
     * - Un barème plus petit est refusé si des notes déjà saisies le dépassent.
     * - Les moyennes de l'enseignement sont recalculées si le coefficient ou le barème change.
     */
    public function updateEvaluation(string $id, array $data)
    {
        return DB::transaction(function () use ($id, $data) {
            $evaluation = Evaluation::query()->lockForUpdate()->find($id);

            if (!$evaluation) {
                throw new Exception('Evaluation introuvable');
            }

            $ancienCoefficient = (int) $evaluation->coefficient;
            $nouveauCoefficient = (int) $data['coefficient'];
            $nouvelleNoteMaximale = (int) $data['note_maximale'];

            // Un barème plus petit ne doit pas rendre des notes existantes invalides
            if ($nouvelleNoteMaximale < (int) $evaluation->note_maximale && $ancienCoefficient > 0) {
                $depassement = $evaluation->notes()
                    ->whereNotNull('valeur')
                    ->where('valeur', '>', $nouvelleNoteMaximale * $ancienCoefficient)
                    ->exists();

                if ($depassement) {
                    throw ValidationException::withMessages([
                        'note_maximale' => "Impossible de passer le barème à /{$nouvelleNoteMaximale} : des notes déjà saisies dépassent {$nouvelleNoteMaximale}.",
                    ]);
                }
            }

            $changements = $this->evaluationRepository->update($evaluation, $data);

            // notes.valeur stocke note × coefficient : on le remet à jour avec le nouveau coefficient
            if ($nouveauCoefficient !== $ancienCoefficient && $ancienCoefficient > 0) {
                $notes = $evaluation->notes()->whereNotNull('valeur')->get();

                foreach ($notes as $note) {
                    $note->valeur = round((float) $note->valeur / $ancienCoefficient * $nouveauCoefficient, 2);
                    $note->save();
                }
            }

            if (array_key_exists('coefficient', $changements) || array_key_exists('note_maximale', $changements)) {
                $this->calculMoyenneService->recalculerPourEnseignement(
                    $evaluation->enseignement_id,
                    $evaluation->periode_academique_id
                );
            }

            return $changements;
        });
    }

    /**
     * Supprime une évaluation (ses notes partent en cascade) puis recalcule les moyennes de l'enseignement.
     */
    public function deleteEvaluation(string $evaluation) {
        return DB::transaction(function () use ($evaluation) {
            $evaluation = Evaluation::query()->lockForUpdate()->find($evaluation);

            if (!$evaluation) {
                throw new Exception('Evaluation introuvable');
            }

            $enseignementId = $evaluation->enseignement_id;
            $periodeId = $evaluation->periode_academique_id;

            $supprimee = $this->evaluationRepository->delete($evaluation);

            $this->calculMoyenneService->recalculerPourEnseignement($enseignementId, $periodeId);

            return $supprimee;
        });
    }
}
