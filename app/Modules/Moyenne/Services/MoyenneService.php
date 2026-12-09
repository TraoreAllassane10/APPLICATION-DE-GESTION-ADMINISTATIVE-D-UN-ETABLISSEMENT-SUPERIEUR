<?php

namespace App\Modules\Moyenne\Services;

use App\Models\Moyenne;
use App\Models\Niveau;
use App\Models\PeriodeAcademique;
use Exception;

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
            throw new Exception('Aucun cours associé a cette classe !');
        }

        // Moyennes enregistrées, indexées par inscription
        $moyennesEnregistrees = Moyenne::where('enseignement_id', $enseignementId)
            ->where('periode_academique_id', $periodeId)
            ->whereIn('inscription_id', $niveau->inscriptions->pluck('id'))
            ->get()
            ->keyBy('inscription_id');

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
                "rang" => null,
            ];
        }


        // ==================CALCULE DES RANGS=========================

        // Trier les étudiants par moyenne DESC
        usort($data, function ($a, $b) {
            if ($a['moyenne'] === $b['moyenne']) {
                return 0;
            }

            if ($a['moyenne'] === null) return 1;
            if ($b['moyenne'] === null) return -1;

            return ($a['moyenne'] > $b['moyenne']) ? -1 : 1;
        });


        // Calculer le rang (gestion égalités)
        $rangActuel = 1;
        $precedentMoyenne = null;

        foreach ($data as $index => &$etudiant) {
            if ($etudiant['moyenne'] === null) {
                $etudiant['rang'] = 'N/A';

                // Pas de moyenne : pas de rang enregistré
                if ($etudiant['moyenne_id']) {
                    Moyenne::where('id', $etudiant['moyenne_id'])->update(['rang' => null]);
                }
                continue;
            }

            if ($precedentMoyenne !== null && $etudiant['moyenne'] < $precedentMoyenne) {
                $rangActuel = $index + 1;
            }

            $etudiant['rang'] = $rangActuel;
            $precedentMoyenne = $etudiant['moyenne'];

            // Mise à jour du rang de l'etudiant
            Moyenne::where('id', $etudiant['moyenne_id'])->update(['rang' => $etudiant['rang']]);
        }

        unset($etudiant); //Sécurité pour libérer la référence PHP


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
