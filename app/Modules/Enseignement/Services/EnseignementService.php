<?php

namespace App\Modules\Enseignement\Services;

use App\Models\Enseignement;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use Illuminate\Validation\ValidationException;


class EnseignementService
{
    public function __construct(
        protected AnneeAcademiqueService $anneeAcademiqueService
    ) {}

    // Enseignements de l'année de travail de l'utilisateur (sans cache : cours, classes et professeur toujours à jour)
    public function getEnseignements()
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        if (!$anneeActive) {
            return collect();
        }

        return Enseignement::where('annee_universitaire_id', $anneeActive->id)->latest()->get();
    }

    public function getEnseignementPaginate(string $professeurQuery, string $coursQuery, string $niveauQuery)
    {
        $enseignements = Enseignement::query();

        $enseignements->when($professeurQuery, function ($q) use ($professeurQuery) {
            if ($professeurQuery !== "") {
                $q->where("professeur_id", $professeurQuery);
            }
        });

        $enseignements->when($coursQuery, function ($q) use ( $coursQuery) {
            if ($coursQuery !== "") {
                $q->where("cours_id", $coursQuery);
            }
        });

         $enseignements->when($niveauQuery, function ($q) use ( $niveauQuery) {
            if ($niveauQuery !== "") {
                $q->whereHas('niveaux', function($q) use ($niveauQuery) {
                    $q->where('niveau_id', $niveauQuery);
                });
            }
        });

         return $enseignements->latest()->paginate(20);
    }

    public function getEnseignement(string $id)
    {
        return Enseignement::where("id", $id)->first();
    }

    /**
     * Enseignements du professeur sur l'année de travail (formulaire et filtres de l'espace professeur).
     * Sans filtre d'année, les enseignements des années passées étaient proposés.
     */
    public function getEnseignementByProfesseurId(string $professeurId)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        if (!$anneeActive) {
            return collect();
        }

        return Enseignement::where('professeur_id', $professeurId)
            ->where('annee_universitaire_id', $anneeActive->id)
            ->get();
    }

    public function createEnseignement(string $coursId, string $professeurId)
    {
        $anneeActive = $this->anneeAcademiqueService->getAnneeActive();

        $enseignement = Enseignement::create([
            "professeur_id" => $professeurId,
            "cours_id" => $coursId,
            "annee_universitaire_id" => $anneeActive->id
        ]);


        return $enseignement;
    }

    public function updateEnseignement(string $id, array $data)
    {
        $enseignement = Enseignement::findOrFail($id);

        $syncData = [];
        foreach ($data as $item) {
            $niveauId = $item['niveauId'] ?? $item['niveau_id'] ?? null;
            $coeff = $item['coefficient'] ?? 1;
            if ($niveauId) {
                $syncData[$niveauId] = [
                    'coefficient' => $coeff
                ];
            }
        }

        $enseignementModifie = $enseignement->niveaux()->sync($syncData);


        return $enseignementModifie;
    }

    public function deleteEnseignement(string $id)
    {
        $enseignement = Enseignement::findOrFail($id);
        $enseignementSupprime = $enseignement->delete();


        return $enseignementSupprime;
    }

    /**
     * Modifie le coefficient d'un enseignement dans UNE classe, sans toucher aux autres classes.
     * (L'ancien syncWithPivotValues détachait toutes les autres classes : bug B12.)
     *
     * @throws ValidationException si l'enseignement n'est pas donné dans cette classe
     */
    public function updateCoefficentInClasse(Enseignement $enseignement, array $data): void
    {
        $classeId = (int) $data['classeId'];

        if (! $enseignement->niveaux()->whereKey($classeId)->exists()) {
            throw ValidationException::withMessages([
                'classeId' => "Cet enseignement n'est pas donné dans cette classe.",
            ]);
        }

        $enseignement->niveaux()->updateExistingPivot($classeId, [
            'coefficient' => $data['coefficient'],
        ]);
    }
}
