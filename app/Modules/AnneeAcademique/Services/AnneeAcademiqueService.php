<?php

namespace App\Modules\AnneeAcademique\Services;

use App\Models\AnneeUniversitaire;
use App\Modules\AnneeAcademique\Repositories\AnneeAcademiqueRepository;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\ValidationException;

class AnneeAcademiqueService
{

    public function __construct(
        protected AnneeAcademiqueRepository $anneeAcademiqueRepository
    ) {}

    public function all()
    {
        $annees_academiques = Cache::remember("annees_academiques:all", 3600, function () {
            return $this->anneeAcademiqueRepository->all();
        });

        return $annees_academiques;
    }

    // Liste des années avec leur nombre d'inscrits (non mise en cache : le nombre évolue à chaque inscription)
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
        $annee = $this->anneeAcademiqueRepository->create($data);

        Cache::forget('annees_academiques:all');

        return $annee;
    }

    public function update(AnneeUniversitaire $annee, array $data)
    {
        $annee = $this->anneeAcademiqueRepository->update($annee, $data);

        Cache::forget('annees_academiques:all');
        $this->oublierAnneeActive();

        return $annee;
    }

    /**
     * Supprime une année académique.
     * Refusée si l'année possède au moins un inscrit (la suppression effacerait
     * en cascade inscriptions, paiements, notes…).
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

        $resultat = $this->anneeAcademiqueRepository->delete($annee);

        Cache::forget('annees_academiques:all');
        $this->oublierAnneeActive();

        return $resultat;
    }

    // Recupere l'annee active de l'utilisateur connecté (cache propre à chaque utilisateur)
    public function getAnneeActive()
    {
        $anneeActive = Cache::remember($this->cleAnneeActive(), 3600, function () {
            return $this->anneeAcademiqueRepository->anneeActive();
        });

        return $anneeActive;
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

        $this->oublierAnneeActive();
    }

    private function cleAnneeActive(): string
    {
        return 'annee_active:' . Auth::id();
    }

    private function oublierAnneeActive(): void
    {
        Cache::forget($this->cleAnneeActive());
    }
}
