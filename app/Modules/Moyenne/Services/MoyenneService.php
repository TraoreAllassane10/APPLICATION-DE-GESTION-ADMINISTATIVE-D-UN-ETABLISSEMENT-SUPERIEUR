<?php

namespace App\Modules\Moyenne\Services;

use App\Models\Bulletin;
use App\Models\Moyenne;
use App\Models\Niveau;
use App\Models\PeriodeAcademique;
use Illuminate\Validation\ValidationException;

class MoyenneService
{
    public function __construct(protected CalculMoyenneService $calculMoyenneService) {}

    public function getMoyennes(int $classeId, int $enseignementId, int $periodeId)
    {
        $data = [];

        $periode = PeriodeAcademique::findOrFail($periodeId);

        // Récupere la classe et ses inscrits de l'année de la période
        $niveau = Niveau::with(['inscriptions' => function ($q) use ($periode) {
            $q->where('annee_universitaire_id', $periode->annee_universitaire_id);
        }])
            ->where('id', $classeId)
            ->firstOrFail();

        // Récupere l'enseignement sélectionné
        $enseignement = $niveau->enseignements()
            ->where('enseignement_id', $enseignementId)
            ->with(['evaluations' => function ($q) use ($periodeId) {
                $q->with('notes')->where('periode_academique_id', $periodeId);
            }])
            ->first();

        if (!$enseignement) {
            throw ValidationException::withMessages([
                'enseignementId' => "Cet enseignement n'est pas donné dans cette classe.",
            ]);
        }

        // Moyennes enregistrées, indexées par inscription
        $moyennesEnregistrees = Moyenne::where('enseignement_id', $enseignementId)
            ->where('periode_academique_id', $periodeId)
            ->whereIn('inscription_id', $niveau->inscriptions->pluck('id'))
            ->get()
            ->keyBy('inscription_id');

        // Bulletins publiés de la période : appréciations figées pour ces étudiants
        $inscriptionsBulletinPublie = Bulletin::withoutEagerLoads()
            ->where('periode_academique_id', $periodeId)
            ->where('statut', 'PUBLIE')
            ->whereIn('inscription_id', $niveau->inscriptions->pluck('id'))
            ->pluck('inscription_id')
            ->map(fn ($id) => (int) $id);

        // Calcule la moyenne de chaque etudiant (formule unique : CalculMoyenneService)
        foreach ($niveau->inscriptions as $inscrit) {
            $notesEtudiant = collect();
            $evaluations = [];

            foreach ($enseignement->evaluations as $evaluation) {
                $noteObj = $evaluation->notes->firstWhere('inscription_id', $inscrit->id);

                if ($noteObj) {
                    $notesEtudiant->put($evaluation->id, $noteObj);
                }

                // Note affichée sur le barème de l'évaluation (0 compris ; absence ou non saisie => null)
                $note = null;
                if ($noteObj && $this->calculMoyenneService->noteCompte($noteObj->valeur, $noteObj->est_absent) && $evaluation->coefficient > 0) {
                    $note = round((float) $noteObj->valeur / $evaluation->coefficient, 2);
                }

                $evaluations[] = [
                    "id" => $evaluation->id,
                    "note" => $note,
                    "note_maximale" => $evaluation->note_maximale,
                    "coefficient" => $evaluation->coefficient
                ];
            }

            $calcul = $this->calculMoyenneService->calculer(
                $this->calculMoyenneService->lignes($enseignement->evaluations, $notesEtudiant)
            );

            // Recupere la moyenne de l'etudiant dans la table moyennes
            $moyenne = $moyennesEnregistrees->get($inscrit->id);

            $data[] = [
                "id" => $inscrit->etudiant->ip,
                "inscription_id" => $inscrit->id,
                "nom" => $inscrit->etudiant->nom,
                "prenom" => $inscrit->etudiant->prenom,
                "evaluations" => $evaluations,
                "total_notes" => $calcul['total'],
                "diviseur" => $calcul['diviseur'],
                "moyenne_id" => $moyenne?->id,
                "moyenne" => $moyenne?->valeur !== null ? (float) $moyenne->valeur : null,
                "appreciation" => $moyenne?->appreciation,
                "bulletinPublie" => $inscriptionsBulletinPublie->contains((int) $inscrit->id),
                "rang" => null,
            ];
        }


        // ==================CALCULE DES RANGS=========================
        // Lecture seule : rangs calculés en mémoire pour l'affichage (B21).
        // Ils sont enregistrés en base après chaque recalcul (CalculMoyenneService::enregistrerRangs).
        $rangs = $this->calculMoyenneService->classer(array_column($data, 'moyenne'));

        foreach (array_keys($data) as $index) {
            $data[$index]['rang'] = $rangs[$index] ?? 'N/A';
        }


        // Tri final de la liste par Ordre Alphabétique (Nom, puis Prénom)
        usort($data, function ($a, $b) {
            // Comparaison des noms sans tenir compte de la casse
            $compareNom = strcasecmp($a['nom'], $b['nom']);
            if ($compareNom !== 0) {
                return $compareNom;
            }

            // Si les noms sont identiques, on compare les prénoms
            return strcasecmp($a['prenom'], $b['prenom']);
        });


        // Coefficient de l'enseignement dans la classe selectionnée
        $coefficient = $enseignement->pivot->coefficient;

        return [
            "data" => $data,
            "coefficient" => $coefficient
        ];
    }
}
