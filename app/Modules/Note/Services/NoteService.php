<?php

namespace App\Modules\Note\Services;

use App\Modules\Evaluation\Events\EvaluationNoteUpdated;
use App\Modules\Evaluation\Services\EvaluationService;
use App\Modules\Utilisateur\Services\UserService;
use App\Notifications\NoteEditedNotification;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class NoteService
{
    public function __construct(
        protected EvaluationService $evaluationService,
        protected UserService $userService
    ) {}

    public function createOrUpdateNote(array $data)
    {
        $evaluation = $this->evaluationService->getEvaluation($data['evaluation_id']);

        if (!$evaluation) {
            throw new Exception('Evaluation est introuvable !');
        }

        // Enregistrement des notes et recalcul des moyennes : tout ou rien
        DB::transaction(function () use ($data, $evaluation) {
            foreach ($data['notes'] as $note) {
                $estAbsent = (bool) $note['est_absent'];
                $saisie = $note['valeur'] ?? null;

                // valeur = note × coefficient ; absence ou note non saisie => null (exclue du calcul).
                // Une note de 0 est une vraie note et est conservée.
                $valeur = (!$estAbsent && $saisie !== null && $saisie !== '')
                    ? round((float) $saisie * $evaluation->coefficient, 2)
                    : null;

                $evaluation->notes()->updateOrCreate(
                    [
                        "inscription_id" => $note['inscription_id'],
                    ],
                    [
                        "valeur" => $valeur,
                        "est_absent" => $estAbsent
                    ]
                );
            }

            // Listener synchrone : le recalcul des moyennes s'exécute dans la transaction
            EvaluationNoteUpdated::dispatch($evaluation);
        });

        // Envoie une notification aux inspecteurs pédagogiques (après validation des écritures)
        $inspecteurs = $this->userService->getInspecteursPedagogique();
        Notification::send($inspecteurs, new NoteEditedNotification($evaluation));

        return $evaluation;
    }
}
