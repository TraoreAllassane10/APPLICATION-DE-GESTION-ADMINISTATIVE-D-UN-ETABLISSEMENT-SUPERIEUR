<?php

namespace App\Modules\Moyenne\Services;

use App\Models\Bulletin;
use App\Models\Enseignement;
use App\Models\Evaluation;
use App\Models\Inscription;
use App\Models\Moyenne;
use App\Models\Note;
use App\Models\PeriodeAcademique;
use Illuminate\Support\Collection;

/**
 * Formule unique de la moyenne d'un étudiant dans un enseignement, pour une période.
 *
 * Règles validées par le propriétaire :
 *  - une note de 0 compte ;
 *  - une absence (ou une note non saisie) vaut null et est exclue du calcul ;
 *  - barèmes /10 et /20 uniquement ;
 *  - le type d'évaluation n'a aucun poids : seul le coefficient compte.
 *
 * `notes.valeur` stocke note × coefficient de l'évaluation. La moyenne, ramenée sur 20, vaut :
 *   Σ valeurs / Σ (coefficient × note_maximale / 20)
 */
class CalculMoyenneService
{
    /**
     * Calcule la moyenne sur 20 à partir de lignes « évaluation + note de l'étudiant ».
     * Fonction pure (aucun accès à la base), testée unitairement.
     *
     * @param  iterable<array{coefficient: int|float, note_maximale: int|float, valeur: int|float|string|null, est_absent: bool|int|null}>  $lignes
     * @return array{total: float, diviseur: float, moyenne: ?float}
     */
    public function calculer(iterable $lignes): array
    {
        $total = 0.0;
        $diviseur = 0.0;

        foreach ($lignes as $ligne) {
            if (! $this->noteCompte($ligne['valeur'] ?? null, $ligne['est_absent'] ?? false)) {
                continue;
            }

            $coefficient = (float) $ligne['coefficient'];
            $noteMaximale = (float) $ligne['note_maximale'];

            if ($coefficient <= 0 || $noteMaximale <= 0) {
                continue;
            }

            $total += (float) $ligne['valeur'];
            $diviseur += $coefficient * ($noteMaximale / 20);
        }

        return [
            'total' => round($total, 2),
            'diviseur' => round($diviseur, 2),
            'moyenne' => $diviseur > 0 ? round($total / $diviseur, 2) : null,
        ];
    }

    /**
     * Une note compte si elle est saisie et que l'étudiant n'est pas absent (0 compris).
     */
    public function noteCompte(mixed $valeur, mixed $estAbsent): bool
    {
        return ! $estAbsent && $valeur !== null && $valeur !== '';
    }

    /**
     * Recalcule les moyennes de tous les inscrits concernés par un enseignement pour une période.
     *
     * - Seuls les inscrits des classes de l'enseignement, pour l'année de la période, sont pris en compte.
     * - Les inscriptions dont le bulletin de la période est PUBLIE sont ignorées (bulletin figé).
     * - En simulation, rien n'est écrit : on renvoie seulement les changements prévus.
     *
     * @return array{changements: list<array{inscription_id: int, ancienne: ?float, nouvelle: ?float}>, ignorees_publiees: int}
     */
    public function recalculerPourEnseignement(int $enseignementId, int $periodeId, bool $simulation = false): array
    {
        $resultat = ['changements' => [], 'ignorees_publiees' => 0];

        $periode = PeriodeAcademique::find($periodeId);
        $enseignement = Enseignement::find($enseignementId);

        if (! $periode || ! $enseignement) {
            return $resultat;
        }

        $inscriptionIds = $this->inscriptionsConcernees($enseignement, $periode);

        if ($inscriptionIds->isEmpty()) {
            return $resultat;
        }

        // Bulletins publiés : leurs moyennes ne doivent plus bouger
        $inscriptionsPubliees = Bulletin::whereIn('inscription_id', $inscriptionIds)
            ->where('periode_academique_id', $periodeId)
            ->where('statut', 'PUBLIE')
            ->pluck('inscription_id');

        $resultat['ignorees_publiees'] = $inscriptionsPubliees->count();
        $inscriptionIds = $inscriptionIds->diff($inscriptionsPubliees)->values();

        $evaluations = Evaluation::query()
            ->without(['enseignement', 'periode_academique'])
            ->where('enseignement_id', $enseignementId)
            ->where('periode_academique_id', $periodeId)
            ->get(['id', 'coefficient', 'note_maximale']);

        $notesParInscription = Note::whereIn('evaluation_id', $evaluations->pluck('id'))
            ->whereIn('inscription_id', $inscriptionIds)
            ->get()
            ->groupBy('inscription_id');

        $moyennesExistantes = Moyenne::where('enseignement_id', $enseignementId)
            ->where('periode_academique_id', $periodeId)
            ->whereIn('inscription_id', $inscriptionIds)
            ->get()
            ->keyBy('inscription_id');

        foreach ($inscriptionIds as $inscriptionId) {
            $notes = ($notesParInscription->get($inscriptionId) ?? collect())->keyBy('evaluation_id');

            $nouvelle = $this->calculer($this->lignes($evaluations, $notes))['moyenne'];

            $existante = $moyennesExistantes->get($inscriptionId);
            $ancienne = $existante?->valeur !== null ? round((float) $existante->valeur, 2) : null;

            if ($existante && $ancienne === $nouvelle) {
                continue;
            }

            if ($ancienne !== $nouvelle) {
                $resultat['changements'][] = [
                    'inscription_id' => (int) $inscriptionId,
                    'ancienne' => $ancienne,
                    'nouvelle' => $nouvelle,
                ];
            }

            if (! $simulation) {
                Moyenne::updateOrCreate([
                    'inscription_id' => $inscriptionId,
                    'enseignement_id' => $enseignementId,
                    'periode_academique_id' => $periodeId,
                ], [
                    'valeur' => $nouvelle,
                ]);
            }
        }

        // Rangs enregistrés ici, après le recalcul (et non plus pendant la lecture : B21)
        if (! $simulation) {
            $this->enregistrerRangs($enseignement, $periode, $inscriptionsPubliees);
        }

        return $resultat;
    }

    /**
     * Classement par règle de compétition : ex æquo au même rang, puis rang suivant sauté (1, 1, 3).
     * Les moyennes null ne sont pas classées (rang null).
     *
     * @param  array<int|string, float|null>  $moyennes  moyennes indexées par clé (ex. inscription_id)
     * @return array<int|string, int|null> rangs indexés par la même clé
     */
    public function classer(array $moyennes): array
    {
        $rangs = array_map(fn () => null, $moyennes);

        $classees = array_filter($moyennes, fn ($valeur) => $valeur !== null);
        arsort($classees);

        $position = 0;
        $rangActuel = 0;
        $precedente = null;

        foreach ($classees as $cle => $valeur) {
            $position++;

            if ($precedente === null || (float) $valeur < $precedente) {
                $rangActuel = $position;
            }

            $rangs[$cle] = $rangActuel;
            $precedente = (float) $valeur;
        }

        return $rangs;
    }

    /**
     * Enregistre le rang de chaque inscrit, classe par classe de l'enseignement.
     * Les inscriptions au bulletin PUBLIE gardent leur rang (bulletin figé) mais comptent dans le classement.
     *
     * @param  Collection<int, int>  $inscriptionsPubliees
     */
    public function enregistrerRangs(Enseignement $enseignement, PeriodeAcademique $periode, Collection $inscriptionsPubliees): void
    {
        $classeIds = $enseignement->niveaux()->pluck('niveaux.id');

        foreach ($classeIds as $classeId) {
            $inscritsClasse = Inscription::query()
                ->without(['etudiant', 'annee', 'niveaux'])
                ->whereHas('niveaux', fn ($q) => $q->where('niveaux.id', $classeId))
                ->where('annee_universitaire_id', $periode->annee_universitaire_id)
                ->pluck('id');

            $moyennes = Moyenne::where('enseignement_id', $enseignement->id)
                ->where('periode_academique_id', $periode->id)
                ->whereIn('inscription_id', $inscritsClasse)
                ->get();

            $rangs = $this->classer(
                $moyennes->mapWithKeys(fn ($m) => [
                    $m->id => $m->valeur !== null ? (float) $m->valeur : null,
                ])->all()
            );

            foreach ($moyennes as $moyenne) {
                $rang = $rangs[$moyenne->id] ?? null;

                if ($inscriptionsPubliees->contains($moyenne->inscription_id) || $moyenne->rang === $rang) {
                    continue;
                }

                // Mise à jour directe : pas d'événement de modèle à déclencher pour un rang
                Moyenne::whereKey($moyenne->id)->update(['rang' => $rang]);
            }
        }
    }

    /**
     * Construit les lignes de calcul d'un étudiant à partir des évaluations et de ses notes (indexées par evaluation_id).
     *
     * @param  Collection<int, Evaluation>  $evaluations
     * @param  Collection<int, Note>  $notesParEvaluation
     */
    public function lignes(Collection $evaluations, Collection $notesParEvaluation): array
    {
        return $evaluations->map(function ($evaluation) use ($notesParEvaluation) {
            $note = $notesParEvaluation->get($evaluation->id);

            return [
                'coefficient' => $evaluation->coefficient,
                'note_maximale' => $evaluation->note_maximale,
                'valeur' => $note?->valeur,
                'est_absent' => (bool) ($note?->est_absent ?? false),
            ];
        })->all();
    }

    /**
     * Identifiants des inscriptions des classes de l'enseignement, pour l'année de la période.
     */
    public function inscriptionsConcernees(Enseignement $enseignement, PeriodeAcademique $periode): Collection
    {
        $classeIds = $enseignement->niveaux()->pluck('niveaux.id');

        return Inscription::query()
            ->without(['etudiant', 'annee', 'niveaux'])
            ->whereHas('niveaux', fn ($q) => $q->whereIn('niveaux.id', $classeIds))
            ->where('annee_universitaire_id', $periode->annee_universitaire_id)
            ->pluck('id')
            ->unique()
            ->values();
    }
}
