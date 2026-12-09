<?php

namespace App\Console\Commands;

use App\Models\Evaluation;
use App\Models\Moyenne;
use App\Models\Note;
use App\Modules\Moyenne\Services\CalculMoyenneService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Recalcule les moyennes existantes avec la formule corrigée (une note de 0 compte).
 *
 * Idempotente : la relancer ne change plus rien. Les moyennes des bulletins PUBLIE ne sont pas touchées.
 * ⚠️ Faire une sauvegarde de la base avant de l'exécuter sans --dry-run.
 */
class RecalculerMoyennes extends Command
{
    protected $signature = 'moyennes:recalculer
                            {--periode= : Limiter le recalcul à une période académique (id)}
                            {--dry-run : Afficher les changements et les anomalies sans rien écrire}';

    protected $description = 'Recalcule les moyennes par enseignement et par période avec la formule en vigueur';

    public function handle(CalculMoyenneService $calculMoyenneService): int
    {
        $simulation = (bool) $this->option('dry-run');
        $periodeId = $this->option('periode');

        if ($periodeId !== null && ! ctype_digit((string) $periodeId)) {
            $this->error('L\'option --periode doit être un identifiant numérique.');

            return self::FAILURE;
        }

        $this->info($simulation
            ? 'Simulation (--dry-run) : aucune écriture en base.'
            : 'Recalcul des moyennes. Assurez-vous d\'avoir sauvegardé la base.');

        $this->afficherAnomalies($periodeId);

        // Couples (enseignement, période) ayant des évaluations ou des moyennes déjà enregistrées
        $couples = Evaluation::query()
            ->without(['enseignement', 'periode_academique'])
            ->when($periodeId, fn ($q) => $q->where('periode_academique_id', $periodeId))
            ->select('enseignement_id', 'periode_academique_id')
            ->distinct()
            ->get()
            ->map(fn ($e) => [(int) $e->enseignement_id, (int) $e->periode_academique_id])
            ->merge(
                Moyenne::query()
                    ->when($periodeId, fn ($q) => $q->where('periode_academique_id', $periodeId))
                    ->select('enseignement_id', 'periode_academique_id')
                    ->distinct()
                    ->get()
                    ->map(fn ($m) => [(int) $m->enseignement_id, (int) $m->periode_academique_id])
            )
            ->unique(fn ($c) => $c[0].'-'.$c[1])
            ->values();

        $lignes = [];
        $totalIgnorees = 0;

        foreach ($couples as [$enseignementId, $periode]) {
            $resultat = $simulation
                ? $calculMoyenneService->recalculerPourEnseignement($enseignementId, $periode, true)
                : DB::transaction(fn () => $calculMoyenneService->recalculerPourEnseignement($enseignementId, $periode));

            $totalIgnorees += $resultat['ignorees_publiees'];

            foreach ($resultat['changements'] as $changement) {
                $lignes[] = [
                    $enseignementId,
                    $periode,
                    $changement['inscription_id'],
                    $changement['ancienne'] ?? '—',
                    $changement['nouvelle'] ?? '—',
                ];
            }
        }

        if ($lignes === []) {
            $this->info('Aucune moyenne à modifier.');
        } else {
            $this->table(['Enseignement', 'Période', 'Inscription', 'Ancienne', 'Nouvelle'], $lignes);
        }

        $this->line(sprintf(
            '%d couple(s) enseignement/période analysé(s), %d moyenne(s) %s, %d moyenne(s) de bulletins publiés ignorée(s).',
            $couples->count(),
            count($lignes),
            $simulation ? 'à modifier' : 'modifiée(s)',
            $totalIgnorees
        ));

        return self::SUCCESS;
    }

    /**
     * Signale les données incohérentes avec les règles (sans les modifier).
     */
    private function afficherAnomalies(?string $periodeId): void
    {
        $baremesInvalides = Evaluation::query()
            ->without(['enseignement', 'periode_academique'])
            ->when($periodeId, fn ($q) => $q->where('periode_academique_id', $periodeId))
            ->whereNotIn('note_maximale', [10, 20])
            ->get(['id', 'titre', 'note_maximale']);

        if ($baremesInvalides->isNotEmpty()) {
            $this->warn('Évaluations avec un barème autre que /10 ou /20 (calculées au prorata de leur barème) :');
            $this->table(['Évaluation', 'Titre', 'Barème'], $baremesInvalides->map(fn ($e) => [$e->id, $e->titre, $e->note_maximale])->all());
        }

        $notesHorsBareme = Note::query()
            ->join('evaluations', 'evaluations.id', '=', 'notes.evaluation_id')
            ->when($periodeId, fn ($q) => $q->where('evaluations.periode_academique_id', $periodeId))
            ->whereNotNull('notes.valeur')
            ->where('evaluations.coefficient', '>', 0)
            ->whereRaw('notes.valeur > evaluations.note_maximale * evaluations.coefficient')
            ->get(['notes.id', 'notes.evaluation_id', 'notes.inscription_id', 'notes.valeur', 'evaluations.coefficient', 'evaluations.note_maximale']);

        if ($notesHorsBareme->isNotEmpty()) {
            $this->warn('Notes supérieures au barème de leur évaluation (à corriger à la main) :');
            $this->table(
                ['Note', 'Évaluation', 'Inscription', 'Note saisie', 'Barème'],
                $notesHorsBareme->map(fn ($n) => [
                    $n->id,
                    $n->evaluation_id,
                    $n->inscription_id,
                    round((float) $n->valeur / $n->coefficient, 2),
                    $n->note_maximale,
                ])->all()
            );
        }
    }
}
