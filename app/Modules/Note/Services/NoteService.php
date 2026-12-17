<?php

namespace App\Modules\Note\Services;

use App\Models\Bulletin;
use App\Models\Evaluation;
use App\Models\Inscription;
use App\Modules\Evaluation\Events\EvaluationNoteUpdated;
use App\Modules\Evaluation\Services\EvaluationService;
use App\Modules\Utilisateur\Services\UserService;
use App\Notifications\NoteEditedNotification;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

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

        // Bulletin publié = notes figées : refus si une note de ces étudiants change (422)
        $this->verifierNotesNonFigees($evaluation, $data['notes']);

        // Enregistrement des notes et recalcul des moyennes : tout ou rien
        DB::transaction(function () use ($data, $evaluation) {
            foreach ($data['notes'] as $note) {
                $estAbsent = (bool) $note['est_absent'];
                $valeur = $this->valeurStockee($note, $evaluation);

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

    /**
     * Inscriptions (parmi celles données) dont le bulletin de la période est publié.
     */
    public function inscriptionsAvecBulletinPublie(int $periodeId, array $inscriptionIds): Collection
    {
        return Bulletin::withoutEagerLoads()
            ->where('periode_academique_id', $periodeId)
            ->where('statut', 'PUBLIE')
            ->whereIn('inscription_id', $inscriptionIds)
            ->pluck('inscription_id')
            ->map(fn ($id) => (int) $id);
    }

    /**
     * Une note dont le bulletin de la période est publié ne peut plus changer.
     * Les notes renvoyées sans changement (la page envoie toute la classe) sont acceptées.
     */
    private function verifierNotesNonFigees(Evaluation $evaluation, array $notes): void
    {
        $figees = $this->inscriptionsAvecBulletinPublie(
            (int) $evaluation->periode_academique_id,
            collect($notes)->pluck('inscription_id')->all()
        );

        if ($figees->isEmpty()) {
            return;
        }

        $existantes = $evaluation->notes()->whereIn('inscription_id', $figees)->get()->keyBy('inscription_id');
        $modifiees = [];

        foreach ($notes as $note) {
            $inscriptionId = (int) $note['inscription_id'];

            if (! $figees->contains($inscriptionId)) {
                continue;
            }

            $existante = $existantes->get($inscriptionId);
            $ancienneValeur = $existante?->valeur !== null ? round((float) $existante->valeur, 2) : null;
            $nouvelleValeur = $this->valeurStockee($note, $evaluation);

            if ($ancienneValeur !== $nouvelleValeur || (bool) $existante?->est_absent !== (bool) $note['est_absent']) {
                $modifiees[] = $inscriptionId;
            }
        }

        if ($modifiees === []) {
            return;
        }

        $noms = Inscription::with('etudiant')->whereIn('id', $modifiees)->get()
            ->map(fn ($inscription) => trim($inscription->etudiant?->nom.' '.$inscription->etudiant?->prenom))
            ->join(', ');

        throw ValidationException::withMessages([
            'notes' => "Bulletin publié : les notes de {$noms} ne peuvent plus être modifiées.",
        ]);
    }

    /**
     * Valeur enregistrée : note × coefficient ; absence ou note non saisie => null (exclue du calcul).
     * Une note de 0 est une vraie note et est conservée.
     */
    private function valeurStockee(array $note, Evaluation $evaluation): ?float
    {
        $saisie = $note['valeur'] ?? null;

        if ((bool) $note['est_absent'] || $saisie === null || $saisie === '') {
            return null;
        }

        return round((float) $saisie * $evaluation->coefficient, 2);
    }
}
