<?php

namespace App\Modules\Moyenne\Listeners;

use App\Modules\Evaluation\Events\EvaluationNoteUpdated;
use App\Modules\Evaluation\Events\EvaluationUpdated;
use App\Modules\Moyenne\Services\CalculMoyenneService;

/**
 * Recalcule les moyennes d'un enseignement après la saisie des notes d'une évaluation.
 * La formule est portée par CalculMoyenneService (source unique).
 * Exécuté de façon synchrone, donc dans la transaction de la saisie des notes.
 */
class UpdateMoyenneEnseignement
{
    public function __construct(protected CalculMoyenneService $calculMoyenneService) {}

    public function handle(EvaluationUpdated|EvaluationNoteUpdated $event): void
    {
        // EvaluationUpdated ne porte pas d'évaluation (événement inutilisé) : rien à recalculer
        $evaluation = $event->evaluation ?? null;

        if (! $evaluation) {
            return;
        }

        $this->calculMoyenneService->recalculerPourEnseignement(
            $evaluation->enseignement_id,
            $evaluation->periode_academique_id
        );
    }
}
