<?php

namespace App\Modules\AnneeAcademique\Services;

use App\Models\AnneeUniversitaire;
use App\Modules\AnneeAcademique\Repositories\AnneeAcademiqueRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AnneeAcademiqueService
{

    public function __construct(
        protected AnneeAcademiqueRepository $anneeAcademiqueRepository
    ) {}

    // Liste des années avec leur nombre d'inscrits
    public function allAvecNombreInscrits()
    {
        return $this->anneeAcademiqueRepository->allAvecNombreInscrits();
    }

    public function find(string $id)
    {
        return AnneeUniversitaire::find($id);
    }

    public function create(array $data)
    {
        //Creation d'une année scolaire
        return $this->anneeAcademiqueRepository->create($data);
    }

    public function update(AnneeUniversitaire $annee, array $data)
    {
        return $this->anneeAcademiqueRepository->update($annee, $data);
    }

    /**
     * Supprime une année académique.
     * Refusée si l'année possède au moins un inscrit (la suppression effacerait
     * en cascade inscriptions, paiements, notes…).
     * Les utilisateurs qui travaillaient sur cette année voient users.annee_active passer à null
     * (nullOnDelete) et seront repositionnés sur l'année la plus récente.
     *
     * @throws ValidationException
     */
    public function delete(AnneeUniversitaire $annee)
    {
        $nombreInscrits = $annee->inscriptions()->count();

        if ($nombreInscrits > 0) {
            throw ValidationException::withMessages([
                'annee' => "Impossible de supprimer l'année « {$annee->libelle} » : {$nombreInscrits} étudiant(s) y sont inscrits.",
            ]);
        }

        return $this->anneeAcademiqueRepository->delete($annee);
    }

    // Année de travail de l'utilisateur connecté.
    // Pas de cache : simple lecture par clé primaire, toujours à jour (aucune invalidation à gérer).
    public function getAnneeActive()
    {
        return $this->anneeAcademiqueRepository->anneeActive();
    }

    public function editAnneeActive()
    {
        $user = Auth::user();
        $anneeActive = AnneeUniversitaire::where("id", $user->annee_active)->first();
        $touteLesAnnees = AnneeUniversitaire::orderByDesc("date_fin")->get();

        return [$anneeActive, $touteLesAnnees];
    }

    // Change l'année de travail de l'utilisateur connecté
    public function changeAnneeActive(AnneeUniversitaire $annee)
    {
        Auth::user()->update([
            "annee_active" => $annee->id
        ]);
    }
}
